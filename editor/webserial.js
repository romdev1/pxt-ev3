"use strict";
/// <reference path="../node_modules/pxt-core/localtypings/pxteditor.d.ts"/>
/// <reference path="../node_modules/pxt-core/built/pxtsim.d.ts"/>
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebSerialIO = void 0;
var IOState;
(function (IOState) {
    IOState[IOState["Disconnected"] = 0] = "Disconnected";
    IOState[IOState["Connecting"] = 1] = "Connecting";
    IOState[IOState["Connected"] = 2] = "Connected";
})(IOState || (IOState = {}));
class WebSerialIO {
    constructor(port) {
        this.port = port;
        this.onData = (v) => { };
        this.onEvent = (v) => { };
        this.onError = (e) => { };
        this.error = (msg) => { };
        this.onConnectionChanged = () => { };
        this.onDeviceConnectionChanged = () => { };
        this.state = IOState.Disconnected;
        console.log("SERIAL: New WebSerialIO");
    }
    static supported() {
        return !!navigator.serial;
    }
    isConnected() {
        return this.state === IOState.Connected;
    }
    isConnecting() {
        return this.state === IOState.Connecting;
    }
    static async createAsync(forceRequest) {
        const serial = navigator.serial;
        if (!serial)
            throw new Error("WEBSERIAL_NOT_SUPPORTED");
        let port;
        if (!forceRequest) {
            const ports = await serial.getPorts();
            if (ports && ports.length > 0) { // Use the previously allowed port
                port = ports[0];
            }
        }
        if (!port) { // If the port is not found
            try {
                port = await serial.requestPort({});
            }
            catch (e) {
                if ((e === null || e === void 0 ? void 0 : e.name) === "NotFoundError") { // User closed the port selection window
                    throw new Error("NO_PORT_SELECTED");
                }
                if ((e === null || e === void 0 ? void 0 : e.name) === "SecurityError") { // Access to the serial port was denied
                    throw new Error("PORT_PERMISSION_DENIED");
                }
                throw e;
            }
        }
        return new WebSerialIO(port);
    }
    async reconnectAsync() {
        if (this.state === IOState.Connected)
            return; // Port is already open
        if (this.state === IOState.Connecting)
            throw new Error("CONNECT_IN_PROGRESS");
        this.state = IOState.Connecting;
        try {
            await this.port.open({ baudRate: 460800, bufferSize: 4096 });
            this.state = IOState.Connected;
            this.onConnectionChanged();
            this.startReader();
        }
        catch (e) {
            this.state = IOState.Disconnected;
            if ((e === null || e === void 0 ? void 0 : e.name) === "NetworkError") {
                throw new Error("PORT_OPEN_FAILED");
            }
            if ((e === null || e === void 0 ? void 0 : e.name) === "SecurityError") {
                throw new Error("PORT_PERMISSION_DENIED");
            }
            throw e;
        }
    }
    async disconnectAsync() {
        if (this.state === IOState.Disconnected)
            return;
        this.state = IOState.Disconnected;
        try {
            if (this.reader) {
                try {
                    await this.reader.cancel();
                }
                catch (_a) { }
                try {
                    this.reader.releaseLock();
                }
                catch (_b) { }
                this.reader = undefined;
            }
            if (this.writer) {
                try {
                    this.writer.releaseLock();
                }
                catch (_c) { }
                this.writer = undefined;
            }
            await this.port.close();
        }
        catch (e) {
            console.warn("SERIAL: close error", e);
        }
        this.onConnectionChanged();
    }
    async sendPacketAsync(pkt) {
        if (!this.writer) {
            this.writer = this.port.writable.getWriter();
        }
        await this.writer.write(pkt);
    }
    disposeAsync() {
        return this.disconnectAsync();
    }
    bufferSize(buf) {
        return pxt.HF2.read16(buf, 0) + 2;
    }
    async startReader() {
        var _a;
        this.reader = this.port.readable.getReader();
        let buffer;
        try {
            while (this.state === IOState.Connected) {
                const { done, value } = await this.reader.read();
                if (done || !value)
                    break;
                buffer = buffer
                    ? pxt.U.uint8ArrayConcat([buffer, value])
                    : value;
                while (buffer && buffer.length >= 2) {
                    const size = pxt.HF2.read16(buffer, 0) + 2;
                    if (buffer.length < size)
                        break;
                    const pkt = buffer.slice(0, size);
                    this.onData(pkt);
                    buffer = buffer.length > size ? buffer.slice(size) : undefined;
                }
            }
        }
        catch (e) {
            console.warn("Reader crashed", e);
        }
        finally {
            this.state = IOState.Disconnected;
            try {
                (_a = this.reader) === null || _a === void 0 ? void 0 : _a.releaseLock();
            }
            catch (_b) { }
            this.reader = undefined;
            this.onConnectionChanged();
        }
    }
}
exports.WebSerialIO = WebSerialIO;
