"use strict";
/// <reference path="../node_modules/pxt-core/localtypings/pxteditor.d.ts"/>
/// <reference path="../node_modules/pxt-core/built/pxtsim.d.ts"/>
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebHidIO = void 0;
var IOState;
(function (IOState) {
    IOState[IOState["Disconnected"] = 0] = "Disconnected";
    IOState[IOState["Connecting"] = 1] = "Connecting";
    IOState[IOState["Connected"] = 2] = "Connected";
})(IOState || (IOState = {}));
class WebHidIO {
    constructor(device) {
        this.device = device;
        this.onData = (v) => { };
        this.onEvent = (v) => { };
        this.onError = (e) => { };
        this.error = (msg) => { };
        this.onConnectionChanged = () => { };
        this.onDeviceConnectionChanged = () => { };
        this.state = IOState.Disconnected;
        console.log("HID: New WebHidIO", device === null || device === void 0 ? void 0 : device.productName);
        this.onInputReportBound = this.handleInputReport.bind(this);
        this.onDisconnectBound = this.handleDisconnect.bind(this);
    }
    static supported() {
        return typeof navigator !== "undefined" && !!navigator.hid;
    }
    static getFilters() {
        var _a, _b, _c;
        // 1. Check compile.hidSelectors (standard MakeCode WebHID configuration)
        const selectors = (_b = (_a = pxt.appTarget) === null || _a === void 0 ? void 0 : _a.compile) === null || _b === void 0 ? void 0 : _b.hidSelectors;
        if (selectors && selectors.length > 0) {
            const filters = [];
            for (const s of selectors) {
                const f = {};
                if (s.vid)
                    f.vendorId = parseInt(s.vid, 16);
                if (s.pid)
                    f.productId = parseInt(s.pid, 16);
                if (s.usagePage)
                    f.usagePage = parseInt(s.usagePage, 16);
                if (s.usageId)
                    f.usage = parseInt(s.usageId, 16);
                if (Object.keys(f).length > 0) {
                    filters.push(f);
                }
            }
            if (filters.length > 0) {
                return filters;
            }
        }
        // 2. Fallback to serial.vendorId / productId
        const serial = (_c = pxt.appTarget) === null || _c === void 0 ? void 0 : _c.serial;
        const vendorId = (serial === null || serial === void 0 ? void 0 : serial.vendorId) ? parseInt(serial.vendorId, 16) : undefined;
        const productId = (serial === null || serial === void 0 ? void 0 : serial.productId) ? parseInt(serial.productId, 16) : undefined;
        if (vendorId !== undefined) {
            const filter = { vendorId };
            if (productId !== undefined) {
                filter.productId = productId;
            }
            return [filter];
        }
        return [{}];
    }
    static findDevice(devices) {
        var _a, _b, _c;
        if (!devices || devices.length === 0)
            return null;
        // 1. Check compile.hidSelectors
        const selectors = (_b = (_a = pxt.appTarget) === null || _a === void 0 ? void 0 : _a.compile) === null || _b === void 0 ? void 0 : _b.hidSelectors;
        if (selectors && selectors.length > 0) {
            for (const s of selectors) {
                const vid = s.vid ? parseInt(s.vid, 16) : undefined;
                const pid = s.pid ? parseInt(s.pid, 16) : undefined;
                if (vid !== undefined) {
                    const match = devices.find((d) => d.vendorId === vid && (pid === undefined || d.productId === pid));
                    if (match)
                        return match;
                }
            }
        }
        // 2. Fallback to serial.vendorId / productId
        const serial = (_c = pxt.appTarget) === null || _c === void 0 ? void 0 : _c.serial;
        const vendorId = (serial === null || serial === void 0 ? void 0 : serial.vendorId) ? parseInt(serial.vendorId, 16) : undefined;
        const productId = (serial === null || serial === void 0 ? void 0 : serial.productId) ? parseInt(serial.productId, 16) : undefined;
        if (vendorId !== undefined) {
            const match = devices.find((d) => d.vendorId === vendorId && (productId === undefined || d.productId === productId));
            if (match)
                return match;
        }
        return devices[0];
    }
    isConnected() {
        var _a;
        return this.state === IOState.Connected && !!((_a = this.device) === null || _a === void 0 ? void 0 : _a.opened);
    }
    isConnecting() {
        return this.state === IOState.Connecting;
    }
    static async createAsync(forceRequest) {
        const hid = navigator.hid;
        if (!hid)
            throw new Error("WEBHID_NOT_SUPPORTED");
        let device;
        if (!forceRequest) {
            const devices = await hid.getDevices();
            device = WebHidIO.findDevice(devices);
            if (!device) {
                throw new Error("NO_DEVICE_CONNECTED");
            }
        }
        if (!device) {
            try {
                const devices = await hid.requestDevice({
                    filters: WebHidIO.getFilters()
                });
                if (devices && devices.length > 0) {
                    device = devices[0];
                }
            }
            catch (e) {
                if ((e === null || e === void 0 ? void 0 : e.name) === "NotFoundError") {
                    throw new Error("NO_DEVICE_SELECTED");
                }
                if ((e === null || e === void 0 ? void 0 : e.name) === "SecurityError") {
                    throw new Error("DEVICE_PERMISSION_DENIED");
                }
                throw e;
            }
        }
        if (!device) {
            throw new Error("NO_DEVICE_SELECTED");
        }
        return new WebHidIO(device);
    }
    async reconnectAsync() {
        var _a;
        if (this.state === IOState.Connected && ((_a = this.device) === null || _a === void 0 ? void 0 : _a.opened))
            return;
        if (this.state === IOState.Connecting)
            throw new Error("CONNECT_IN_PROGRESS");
        this.state = IOState.Connecting;
        try {
            const hid = navigator.hid;
            // If the device is not opened (or was disconnected/re-plugged), refresh from hid.getDevices()
            if (hid && (!this.device || !this.device.opened)) {
                const devices = await hid.getDevices();
                const matched = WebHidIO.findDevice(devices);
                if (matched) {
                    this.device = matched;
                }
            }
            if (!this.device) {
                throw new Error("NO_DEVICE_CONNECTED");
            }
            if (!this.device.opened) {
                await this.device.open();
            }
            this.state = IOState.Connected;
            if (hid) {
                hid.removeEventListener("disconnect", this.onDisconnectBound);
                hid.addEventListener("disconnect", this.onDisconnectBound);
            }
            this.device.removeEventListener("inputreport", this.onInputReportBound);
            this.device.addEventListener("inputreport", this.onInputReportBound);
            this.onConnectionChanged();
        }
        catch (e) {
            this.state = IOState.Disconnected;
            if ((e === null || e === void 0 ? void 0 : e.name) === "SecurityError") {
                throw new Error("DEVICE_PERMISSION_DENIED");
            }
            throw e;
        }
    }
    async disconnectAsync() {
        var _a;
        if (this.state === IOState.Disconnected && !((_a = this.device) === null || _a === void 0 ? void 0 : _a.opened))
            return;
        this.state = IOState.Disconnected;
        try {
            const hid = navigator.hid;
            if (hid) {
                hid.removeEventListener("disconnect", this.onDisconnectBound);
            }
            if (this.device) {
                this.device.removeEventListener("inputreport", this.onInputReportBound);
                if (this.device.opened) {
                    await this.device.close();
                }
            }
        }
        catch (e) {
            console.warn("HID: close error", e);
        }
        this.onConnectionChanged();
    }
    async sendPacketAsync(pkt) {
        if (!this.device || !this.device.opened) {
            throw new Error("DEVICE_NOT_CONNECTED");
        }
        // EV3 HID uses report ID 0
        await this.device.sendReport(0, pkt);
    }
    disposeAsync() {
        return this.disconnectAsync();
    }
    handleInputReport(event) {
        const data = event === null || event === void 0 ? void 0 : event.data;
        if (!data || data.byteLength < 2)
            return;
        const buf = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
        this.onData(buf);
    }
    handleDisconnect(event) {
        if (!(event === null || event === void 0 ? void 0 : event.device) || event.device === this.device) {
            console.log("HID: EV3 device disconnected");
            this.disconnectAsync();
        }
    }
}
exports.WebHidIO = WebHidIO;
