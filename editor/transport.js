"use strict";
/// <reference path="../node_modules/pxt-core/localtypings/pxteditor.d.ts"/>
/// <reference path="../node_modules/pxt-core/built/pxtsim.d.ts"/>
Object.defineProperty(exports, "__esModule", { value: true });
exports.transport = exports.DeployTransport = void 0;
const wrap_1 = require("./wrap");
const webserial_1 = require("./webserial");
const webhid_1 = require("./webhid");
var DeployTransport;
(function (DeployTransport) {
    DeployTransport[DeployTransport["None"] = 0] = "None";
    DeployTransport[DeployTransport["FileTransfer"] = 1] = "FileTransfer";
    DeployTransport[DeployTransport["BluetoothWebSerial"] = 2] = "BluetoothWebSerial";
    DeployTransport[DeployTransport["UsbWebHid"] = 3] = "UsbWebHid";
})(DeployTransport = exports.DeployTransport || (exports.DeployTransport = {}));
var TransportState;
(function (TransportState) {
    TransportState[TransportState["Unpaired"] = 0] = "Unpaired";
    TransportState[TransportState["Idle"] = 1] = "Idle";
    TransportState[TransportState["Connecting"] = 2] = "Connecting";
    TransportState[TransportState["Connected"] = 3] = "Connected";
    TransportState[TransportState["Disconnecting"] = 4] = "Disconnecting";
    TransportState[TransportState["FatalError"] = 5] = "FatalError"; // An unrecoverable transport error has occurred
})(TransportState || (TransportState = {}));
class TransportManager {
    constructor() {
        this.state = TransportState.Unpaired;
    }
    /**
     * Connects to the EV3 and returns a ready-to-use wrapper.
     *
     * If the transport is already connected with the same transport type, the existing wrapper is returned.
     * If another connection attempt is already in progress, the same Promise is returned instead of starting a second connection.
     */
    async connectAsync(transportType = DeployTransport.BluetoothWebSerial) {
        var _a, _b;
        if (this.state === TransportState.Connected &&
            this.wrapper &&
            this.currentType === transportType &&
            this.io &&
            ((_b = (_a = this.io).isConnected) === null || _b === void 0 ? void 0 : _b.call(_a))) {
            return this.wrapper; // Already connected
        }
        if (this.connectPromise)
            return this.connectPromise; // If a connection is already in progress, we return the same Promise
        this.connectPromise = this.doConnectAsync(transportType);
        try {
            return await this.connectPromise;
        }
        finally {
            this.connectPromise = undefined;
        }
    }
    /**
     * Performs a single connection attempt.
     *
     * If switching transport type, previous IO is disconnected.
     * If no IO exists, a new connection is created (WebHidIO or WebSerialIO).
     * Otherwise, the existing IO object is reconnected.
     *
     * Known connection errors update the transport state accordingly.
     * The method does not retry failed connections automatically.
     * A new connection attempt is started by the next connectAsync() call.
     */
    async doConnectAsync(transportType) {
        var _a, _b;
        try {
            // Disconnect old IO if switching between USB HID and Bluetooth
            if (this.currentType !== transportType && this.io) {
                try {
                    await this.io.disconnectAsync();
                }
                catch (_c) {
                    // Pass
                }
                this.io = undefined;
                this.wrapper = undefined;
                this.state = TransportState.Unpaired;
            }
            this.currentType = transportType;
            // If an existing IO is disconnected, try reconnecting it; if reconnect fails, discard it
            if (this.io && !((_b = (_a = this.io).isConnected) === null || _b === void 0 ? void 0 : _b.call(_a))) {
                try {
                    this.state = TransportState.Connecting;
                    await this.io.reconnectAsync();
                }
                catch (reconnectErr) {
                    console.log("IO reconnect failed, creating fresh IO instance...", reconnectErr);
                    try {
                        await this.io.disconnectAsync();
                    }
                    catch (_d) {
                        // Pass
                    }
                    this.io = undefined;
                    this.wrapper = undefined;
                }
            }
            // Don't create a new IO if it already exists
            if (!this.io) {
                const force = this.state === TransportState.Unpaired;
                if (transportType === DeployTransport.UsbWebHid) {
                    this.io = await webhid_1.WebHidIO.createAsync(force);
                }
                else if (transportType === DeployTransport.BluetoothWebSerial) {
                    this.io = await webserial_1.WebSerialIO.createAsync(force);
                }
                else {
                    throw new Error("UNSUPPORTED_TRANSPORT");
                }
                // Bind connection state changes
                const currentIo = this.io;
                currentIo.onConnectionChanged = () => {
                    var _a, _b;
                    if (this.io === currentIo && !((_b = (_a = currentIo).isConnected) === null || _b === void 0 ? void 0 : _b.call(_a))) {
                        if (this.state === TransportState.Connected) {
                            this.state = TransportState.Idle;
                        }
                    }
                };
                this.state = TransportState.Connecting;
                await this.io.reconnectAsync();
            }
            if (!this.wrapper) { // If the wrapper is not yet available, create it
                const tag = transportType === DeployTransport.UsbWebHid ? "HID" : "SERIAL";
                this.wrapper = new wrap_1.Ev3Wrapper(this.io, tag);
            }
            this.state = TransportState.Connected;
            return this.wrapper;
        }
        catch (e) {
            if ((e === null || e === void 0 ? void 0 : e.message) === "Timeout") { // The device opened, but the EV3 did not respond to PING
                console.warn("EV3 PING timeout. Selected device/port did not respond.");
                this.state = TransportState.Idle;
                throw new Error("EV3_RESPONSE_TIMEOUT");
            }
            if ((e === null || e === void 0 ? void 0 : e.message) === "NO_PORT_SELECTED" || (e === null || e === void 0 ? void 0 : e.message) === "NO_DEVICE_SELECTED") { // The user closed the selection window
                this.state = TransportState.Unpaired;
                throw e;
            }
            if ((e === null || e === void 0 ? void 0 : e.message) === "NO_DEVICE_CONNECTED") {
                this.state = TransportState.Idle;
                throw e;
            }
            if ((e === null || e === void 0 ? void 0 : e.message) === "PORT_PERMISSION_DENIED" || (e === null || e === void 0 ? void 0 : e.message) === "DEVICE_PERMISSION_DENIED") {
                this.state = TransportState.Idle;
                throw e;
            }
            if ((e === null || e === void 0 ? void 0 : e.message) === "PORT_OPEN_FAILED") {
                console.warn("Bluetooth connection is stuck. Windows did not release the RFCOMM channel. Please reset Bluetooth or re-enable the COM port.");
                if (this.io) { // Destroy the old IO if it exists
                    try {
                        await this.io.disconnectAsync();
                    }
                    catch (_e) {
                        // Pass
                    }
                    this.io = undefined;
                    this.wrapper = undefined;
                }
                this.state = TransportState.Idle;
                throw e;
            }
            // WEBSERIAL_NOT_SUPPORTED, WEBHID_NOT_SUPPORTED or other unknown transport error
            this.state = TransportState.FatalError;
            throw e;
        }
    }
    /**
     * Disconnects the current connection and releases all transport resources.
     *
     * The io and wrapper instances are always cleared after the disconnect attempt.
     * By default the transport becomes Idle. When unpaired is true, the transport becomes Unpaired so the next connection requires selecting a device/port again.
     */
    async disconnectAsync(unpaired) {
        if (!this.io) {
            this.state = unpaired ? TransportState.Unpaired : TransportState.Idle;
            return;
        }
        this.state = TransportState.Disconnecting;
        try {
            await this.io.disconnectAsync();
        }
        finally {
            this.io = undefined;
            this.wrapper = undefined;
            this.currentType = undefined;
            this.state = unpaired ? TransportState.Unpaired : TransportState.Idle;
        }
    }
}
exports.transport = new TransportManager();
