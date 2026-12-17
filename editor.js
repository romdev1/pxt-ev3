(function(){function r(e,n,t){function o(i,f){if(!n[i]){if(!e[i]){var c="function"==typeof require&&require;if(!f&&c)return c(i,!0);if(u)return u(i,!0);var a=new Error("Cannot find module '"+i+"'");throw a.code="MODULE_NOT_FOUND",a}var p=n[i]={exports:{}};e[i][0].call(p.exports,function(r){var n=e[i][1][r];return o(n||r)},p,p.exports,r,e,n,t)}return n[i].exports}for(var u="function"==typeof require&&require,i=0;i<t.length;i++)o(t[i]);return o}return r})()({1:[function(require,module,exports){
"use strict";
/// <reference path="../node_modules/pxt-core/localtypings/pxteditor.d.ts"/>
/// <reference path="../node_modules/pxt-core/built/pxtsim.d.ts"/>
Object.defineProperty(exports, "__esModule", { value: true });
exports.deployCoreAsync = exports.isDeployTransportSelected = exports.resetDeployTransport = exports.getPreferredTransport = exports.setUseBluetoothWebSerial = exports.setUseUsbWebHID = exports.setUseFileTransfer = exports.canUseWebHID = exports.canUseWebSerial = exports.DeployTransport = void 0;
var HF2 = pxt.HF2;
var UF2 = pxtc.UF2;
const transport_1 = require("./transport");
Object.defineProperty(exports, "DeployTransport", { enumerable: true, get: function () { return transport_1.DeployTransport; } });
const webhid_1 = require("./webhid");
const dialogs_1 = require("./dialogs");
// This comes from aux/pxt.lms
const defaultUploadProjectFolder = "BrkProg_SAVE";
// RBF template from aux/pxt.lms.
// The template contains the launcher code in hexadecimal form.
// "XX" is replaced with the hexadecimal path of the ELF file to run.
const rbfTemplate = `
4c45474f580000006d000100000000001c000000000000000e000000821b038405018130813e8053
74617274696e672e2e2e0084006080XX00448581644886488405018130813e80427965210084000a
`;
let preferredTransport = transport_1.DeployTransport.None;
function canUseWebSerial() {
    return !!navigator.serial;
}
exports.canUseWebSerial = canUseWebSerial;
function canUseWebHID() {
    return webhid_1.WebHidIO.supported();
}
exports.canUseWebHID = canUseWebHID;
function setUseFileTransfer() {
    preferredTransport = transport_1.DeployTransport.FileTransfer;
}
exports.setUseFileTransfer = setUseFileTransfer;
function setUseUsbWebHID() {
    preferredTransport = transport_1.DeployTransport.UsbWebHid;
}
exports.setUseUsbWebHID = setUseUsbWebHID;
function setUseBluetoothWebSerial() {
    preferredTransport = transport_1.DeployTransport.BluetoothWebSerial;
}
exports.setUseBluetoothWebSerial = setUseBluetoothWebSerial;
function getPreferredTransport() {
    return preferredTransport;
}
exports.getPreferredTransport = getPreferredTransport;
async function resetDeployTransport() {
    preferredTransport = transport_1.DeployTransport.None;
    await transport_1.transport.disconnectAsync(true);
}
exports.resetDeployTransport = resetDeployTransport;
function isDeployTransportSelected() {
    return preferredTransport !== transport_1.DeployTransport.None;
}
exports.isDeployTransportSelected = isDeployTransportSelected;
async function deployCoreAsync(resp) {
    var _a, _b;
    console.log(`START DEPLOY`);
    const filename = (resp.downloadFileBaseName || "pxt").replace(/^lego-/, "");
    const projectPxtJson = await window.getPxtJson();
    const isFileTransfer = preferredTransport === transport_1.DeployTransport.FileTransfer;
    const isUsbWebHid = preferredTransport === transport_1.DeployTransport.UsbWebHid;
    const isWebSerial = preferredTransport === transport_1.DeployTransport.BluetoothWebSerial;
    const uploadProjectFolder = (isWebSerial || isUsbWebHid) && (projectPxtJson === null || projectPxtJson === void 0 ? void 0 : projectPxtJson.uploadProjectFolder) ? projectPxtJson.uploadProjectFolder : defaultUploadProjectFolder;
    const fspath = `../prjs/${uploadProjectFolder}/`;
    // console.log(`fspath: ${fspath}`);
    const elfPath = fspath + filename + ".elf";
    const rbfPath = fspath + filename + ".rbf";
    // Build rbf
    const rbfHex = rbfTemplate.replace(/\s+/g, "").replace("XX", pxt.U.toHex(pxt.U.stringToUint8Array(elfPath)));
    const rbfBIN = pxt.U.fromHex(rbfHex);
    HF2.write16(rbfBIN, 4, rbfBIN.length);
    // Parse elf
    const origElfUF2 = UF2.parseFile(pxt.U.stringToUint8Array(ts.pxtc.decodeBase64(resp.outfiles[pxt.outputName()])));
    // FILE TRANSFER MODE (UF2 packaging like original pxt-ev3)
    if (isFileTransfer) {
        const mkFile = (ext, data) => {
            const f = UF2.newBlockFile();
            f.filename = "Projects/" + filename + ext;
            if (data) {
                UF2.writeBytes(f, 0, data);
            }
            return f;
        };
        const elfUF2 = mkFile(".elf");
        for (const b of origElfUF2) {
            UF2.writeBytes(elfUF2, b.targetAddr, b.data);
        }
        const combined = UF2.concatFiles([elfUF2, mkFile(".rbf", rbfBIN)]);
        const data = UF2.serializeFile(combined);
        resp.outfiles[pxtc.BINARY_UF2] = btoa(data);
        console.log("DEPLOY FILE READY");
        if ((_a = pxt.commands) === null || _a === void 0 ? void 0 : _a.electronDeployAsync)
            return pxt.commands.electronDeployAsync(resp);
        if ((_b = pxt.commands) === null || _b === void 0 ? void 0 : _b.saveOnlyAsync)
            return pxt.commands.saveOnlyAsync(resp);
        return Promise.resolve();
    }
    // DIRECT FLASH MODE (WebSerial or WebHID)
    const tickPrefix = isUsbWebHid ? "webhid" : "webserial";
    pxt.tickEvent(`${tickPrefix}.flash`);
    try {
        let wrapper;
        try {
            wrapper = await transport_1.transport.connectAsync(preferredTransport);
        }
        catch (connErr) {
            if ((connErr === null || connErr === void 0 ? void 0 : connErr.message) === "NO_PORT_SELECTED" || (connErr === null || connErr === void 0 ? void 0 : connErr.message) === "NO_DEVICE_SELECTED") {
                await resetDeployTransport();
                (0, dialogs_1.resetBluetoothPairingDialog)();
                (0, dialogs_1.resetUsbPairingDialog)();
                console.warn(`${isUsbWebHid ? "USB" : "Bluetooth"} download cancelled: no device/port was selected.`);
                return;
            }
            if ((connErr === null || connErr === void 0 ? void 0 : connErr.message) === "PORT_OPEN_FAILED") {
                await transport_1.transport.disconnectAsync(false);
                const action = await (0, dialogs_1.showBluetoothConnectionStuckDialogAsync)();
                if (action === dialogs_1.ConnectionFailedAction.Retry) {
                    return deployCoreAsync(resp);
                }
                if (action === dialogs_1.ConnectionFailedAction.ReselectDevice) {
                    await transport_1.transport.disconnectAsync(true);
                    return deployCoreAsync(resp);
                }
                return;
            }
            await transport_1.transport.disconnectAsync(false);
            console.warn("Connection attempt failed:", connErr);
            const action = await (0, dialogs_1.showEv3ConnectionFailedDialogAsync)(preferredTransport);
            if (action === dialogs_1.ConnectionFailedAction.Retry) {
                return deployCoreAsync(resp);
            }
            if (action === dialogs_1.ConnectionFailedAction.ReselectDevice) {
                await transport_1.transport.disconnectAsync(true);
                return deployCoreAsync(resp);
            }
            return;
        }
        const isEv3Connected = await wrapper.isEv3ConnectedAsync();
        if (!isEv3Connected) {
            console.warn("EV3 is not responding.");
            await transport_1.transport.disconnectAsync(false);
            const action = await (0, dialogs_1.showEv3ConnectionFailedDialogAsync)(preferredTransport);
            if (action === dialogs_1.ConnectionFailedAction.Retry) {
                return deployCoreAsync(resp);
            }
            if (action === dialogs_1.ConnectionFailedAction.ReselectDevice) {
                await transport_1.transport.disconnectAsync(true);
                return deployCoreAsync(resp);
            }
            return;
        }
        try {
            await wrapper.getEv3NameAsync();
        }
        catch (e) {
            console.warn("Failed to get EV3 name, continuing deployment.", e);
        }
        const isPxtAppRunning = await wrapper.isPxtAppRunningAsync();
        if (isPxtAppRunning) {
            await wrapper.stopAsync();
        }
        try {
            await wrapper.rmAsync(elfPath); // Remove old file of the program
        }
        catch (e) {
            if (!isPxtAppRunning) {
                pxt.log("rm failed, attempting stop and retry rm in case app was running...");
                await wrapper.tryStopRunningAppAsync();
                await wrapper.rmAsync(elfPath);
            }
            else {
                throw e;
            }
        }
        await wrapper.flashAsync(elfPath, UF2.readBytes(origElfUF2, 0, origElfUF2.length * 256));
        await wrapper.flashAsync(rbfPath, rbfBIN);
        await wrapper.runAsync(rbfPath);
        console.log("DEPLOY FINISHED");
        pxt.tickEvent(`${tickPrefix}.success`);
    }
    catch (e) {
        if ((e === null || e === void 0 ? void 0 : e.message) === "NO_PORT_SELECTED" || (e === null || e === void 0 ? void 0 : e.message) === "NO_DEVICE_SELECTED") {
            await resetDeployTransport();
            (0, dialogs_1.resetBluetoothPairingDialog)();
            (0, dialogs_1.resetUsbPairingDialog)();
            console.warn(`${isUsbWebHid ? "USB" : "Bluetooth"} download cancelled: no device/port was selected.`);
            return;
        }
        if ((e === null || e === void 0 ? void 0 : e.message) === "PORT_OPEN_FAILED") {
            await resetDeployTransport();
            (0, dialogs_1.resetBluetoothPairingDialog)();
        }
        pxt.tickEvent(`${tickPrefix}.fail`);
        throw e;
    }
}
exports.deployCoreAsync = deployCoreAsync;

},{"./dialogs":2,"./transport":6,"./webhid":7}],2:[function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.showBluetoothConnectionStuckDialogAsync = exports.showEv3ConnectionFailedDialogAsync = exports.showUsbPairingDialogAsync = exports.showFileTransferDialogAsync = exports.showDownloadDialogAsync = exports.resetBluetoothPairingDialog = exports.resetUsbPairingDialog = exports.resetFileTransferDialog = exports.setConfirmAsync = exports.ConnectionFailedAction = void 0;
const React = require("react");
const deploy_1 = require("./deploy");
const extension_1 = require("./extension");
var ConnectionFailedAction;
(function (ConnectionFailedAction) {
    ConnectionFailedAction[ConnectionFailedAction["Cancel"] = 0] = "Cancel";
    ConnectionFailedAction[ConnectionFailedAction["Retry"] = 1] = "Retry";
    ConnectionFailedAction[ConnectionFailedAction["ReselectDevice"] = 2] = "ReselectDevice";
})(ConnectionFailedAction = exports.ConnectionFailedAction || (exports.ConnectionFailedAction = {}));
let skipFileTransferDialog = false;
let skipUsbPairingDialog = false;
let skipBluetoothPairingDialog = false;
// Standard MakeCode utility pattern for interpolating JSX elements into localized strings with {0}, {1} placeholders
function jsxLF(loc, ...rest) {
    const indices = [];
    loc.replace(/\{\d\}/g, match => {
        indices.push(parseInt(match.substr(1, 1)));
        return match;
    });
    const out = [];
    let parts;
    let i = 0;
    for (const index of indices) {
        parts = loc.split(`{${index}}`);
        out.push(React.createElement("span", { key: i++ }, parts[0]));
        out.push(React.createElement("span", { key: i++ }, rest[index]));
        loc = parts[1];
    }
    out.push(React.createElement("span", { key: i++ }, loc));
    return out;
}
let confirmAsync;
function setConfirmAsync(fn) {
    confirmAsync = fn;
}
exports.setConfirmAsync = setConfirmAsync;
function resetFileTransferDialog() {
    skipFileTransferDialog = false;
}
exports.resetFileTransferDialog = resetFileTransferDialog;
function resetUsbPairingDialog() {
    skipUsbPairingDialog = false;
}
exports.resetUsbPairingDialog = resetUsbPairingDialog;
function resetBluetoothPairingDialog() {
    skipBluetoothPairingDialog = false;
}
exports.resetBluetoothPairingDialog = resetBluetoothPairingDialog;
function showDownloadDialogAsync(projectName) {
    if (!confirmAsync)
        return Promise.resolve();
    // https://msdn.microsoft.com/en-us/library/cc848897.aspx
    // "For security reasons, data URIs are restricted to downloaded resources.
    // Data URIs cannot be used for navigation, for scripting, or to populate frame or iframe elements"
    const downloadFile = !pxt.BrowserUtils.isIE() && !pxt.BrowserUtils.isEdge();
    const docUrl = pxt.appTarget.appTheme.usbDocs ? pxt.appTarget.appTheme.usbDocs : false;
    let selectedTransport = deploy_1.DeployTransport.None;
    const jsx = React.createElement("div", { className: "ui grid stackable" },
        React.createElement("div", { className: "column five wide download-hint" },
            React.createElement("div", { className: "ui header" }, lf("First time here?")),
            React.createElement("strong", { style: { fontSize: "small" } }, lf("You must have version 1.10E or above of the firmware")),
            React.createElement("div", { style: { justifyContent: "center", display: "flex", padding: "1rem" } },
                React.createElement("img", { className: "ui image", src: "/pxt-ev3/static/download/firmware.png", style: { height: "100px" } })),
            React.createElement("a", { href: "/troubleshoot", target: "_blank" }, lf("Check your firmware version here and update if needed"))),
        React.createElement("div", { className: "eleven wide column" },
            React.createElement("div", { className: "ui grid download-options" },
                React.createElement("div", { className: "row" },
                    React.createElement("div", { className: "sixteen wide column" },
                        React.createElement("div", { className: "download-step" },
                            React.createElement("span", { className: "ui yellow circular label" }, "1"),
                            React.createElement("div", { className: "download-step-content" },
                                React.createElement("strong", null, lf("File Transfer")),
                                React.createElement("p", null, lf("This is the historical, standard way to transfer a program to your EV3 over USB. Download the program as a file and transfer it to the EV3 drive manually.")))))),
                React.createElement("div", { className: "row" },
                    React.createElement("div", { className: "sixteen wide column" },
                        React.createElement("div", { className: "download-step" },
                            React.createElement("span", { className: "ui yellow circular label" }, "2"),
                            React.createElement("div", { className: "download-step-content" },
                                React.createElement("strong", null, lf("USB")),
                                React.createElement("p", null, lf("Upload the program directly to your EV3 over a USB cable connection using 'WebHID'.")))))),
                React.createElement("div", { className: "row" },
                    React.createElement("div", { className: "sixteen wide column" },
                        React.createElement("div", { className: "download-step" },
                            React.createElement("span", { className: "ui yellow circular label" }, "3"),
                            React.createElement("div", { className: "download-step-content" },
                                React.createElement("strong", null, lf("Bluetooth")),
                                React.createElement("p", null, lf("Upload the program directly to your EV3 over a Bluetooth connection using 'Web Serial'.")))))),
                React.createElement("div", { className: "row" },
                    React.createElement("div", { className: "sixteen wide column", style: { color: "var(--pxt-neutral-foreground1, #5e5e5e)", paddingTop: "0.5rem" } },
                        React.createElement("i", { className: "info circle icon" }),
                        " ",
                        jsxLF(lf("To change the upload method, click the {0} button next to {1} and select {2}."), React.createElement("strong", null, "'...'"), React.createElement("strong", null,
                            "'",
                            lf("Download"),
                            "'"), React.createElement("strong", null,
                            "'",
                            lf("Upload Method"),
                            "'")))))));
    return confirmAsync({
        header: lf("Download to your EV3"),
        jsx,
        hasCloseIcon: true,
        nonEscapable: true,
        hideCancel: true,
        hideAgree: true,
        className: 'downloaddialog',
        buttons: [
            downloadFile && {
                label: projectName + ".uf2",
                icon: "download",
                className: "lightgrey focused",
                onclick: () => {
                    selectedTransport = deploy_1.DeployTransport.FileTransfer;
                }
            }, (0, deploy_1.canUseWebHID)() && {
                label: lf("USB"),
                icon: "usb",
                className: "usb focused",
                onclick: () => {
                    selectedTransport = deploy_1.DeployTransport.UsbWebHid;
                }
            }, (0, deploy_1.canUseWebSerial)() && {
                label: lf("Bluetooth"),
                icon: "bluetooth",
                className: "bluetooth focused",
                onclick: () => {
                    selectedTransport = deploy_1.DeployTransport.BluetoothWebSerial;
                }
            }, docUrl && {
                label: lf("Help"),
                icon: "help",
                className: "lightgrey",
                url: docUrl
            }
        ].filter(Boolean)
        //timeout: 20000
    }).then(() => {
        switch (selectedTransport) {
            case deploy_1.DeployTransport.FileTransfer:
                pxt.tickEvent("upload.fileTransfer");
                (0, deploy_1.setUseFileTransfer)();
                return extension_1.projectView.compile();
            case deploy_1.DeployTransport.UsbWebHid:
                pxt.tickEvent("upload.usbhid");
                (0, deploy_1.setUseUsbWebHID)();
                return showUsbPairingDialogAsync()
                    .then(shouldContinue => {
                    if (!shouldContinue) {
                        pxt.tickEvent("upload.cancel");
                        (0, deploy_1.resetDeployTransport)();
                        resetFileTransferDialog();
                        resetBluetoothPairingDialog();
                        resetUsbPairingDialog();
                        return;
                    }
                    return extension_1.projectView.compile();
                });
            case deploy_1.DeployTransport.BluetoothWebSerial:
                pxt.tickEvent("upload.bluetooth");
                (0, deploy_1.setUseBluetoothWebSerial)();
                return showBluetoothPairingDialogAsync()
                    .then(shouldContinue => {
                    if (!shouldContinue) {
                        pxt.tickEvent("upload.cancel");
                        (0, deploy_1.resetDeployTransport)();
                        resetFileTransferDialog();
                        resetBluetoothPairingDialog();
                        resetUsbPairingDialog();
                        return;
                    }
                    return extension_1.projectView.compile();
                });
            default:
                return;
        }
    });
}
exports.showDownloadDialogAsync = showDownloadDialogAsync;
function showFileTransferDialogAsync(fn, url, _confirmAsync) {
    if (!confirmAsync || skipFileTransferDialog)
        return Promise.resolve();
    const jsx = (React.createElement("div", { className: "ui two column grid stackable", style: { padding: "0.5rem 0.5rem 0" } },
        React.createElement("div", { className: "column" },
            React.createElement("div", { style: { textAlign: "center", marginBottom: "1rem" } },
                React.createElement("img", { className: "ui medium rounded image", src: "/pxt-ev3/static/download/connect.svg", style: {
                        height: "109px",
                        width: "261px",
                        display: "inline-block"
                    } })),
            React.createElement("div", { style: { display: "flex", alignItems: "flex-start" } },
                React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.1em" } }, "1"),
                React.createElement("div", null,
                    React.createElement("strong", null, lf("Connect the EV3 to your computer with a USB cable")),
                    React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem", color: "var(--pxt-neutral-foreground1, #5e5e5e)" } }, lf("Use the miniUSB port on the top of the EV3 Brick."))))),
        React.createElement("div", { className: "column" },
            React.createElement("div", { style: { textAlign: "center", marginBottom: "1rem" } },
                React.createElement("img", { className: "ui medium rounded image", src: "/pxt-ev3/static/download/transfer.svg", style: {
                        height: "109px",
                        width: "261px",
                        display: "inline-block"
                    } })),
            React.createElement("div", { style: { display: "flex", alignItems: "flex-start" } },
                React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.1em" } }, "2"),
                React.createElement("div", null,
                    React.createElement("strong", null, lf("Move the .uf2 file to the EV3 Brick")),
                    React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem", color: "var(--pxt-neutral-foreground1, #5e5e5e)" } }, lf("Locate the downloaded .uf2 file and drag it to the EV3 USB drive."))))),
        React.createElement("div", { className: "sixteen wide column", style: { color: "var(--pxt-neutral-foreground1, #5e5e5e)", paddingTop: "1.25rem" } },
            React.createElement("i", { className: "info circle icon" }),
            " ",
            jsxLF(lf("The program is saved to the standard {0} folder."), React.createElement("strong", null, "'BrkProg_SAVE'"))),
        React.createElement("div", { className: "sixteen wide column", style: { paddingTop: "0.8rem" } },
            React.createElement("div", { className: "ui toggle checkbox" },
                React.createElement("input", { type: "checkbox", onChange: e => {
                        skipFileTransferDialog = e.currentTarget.checked;
                    } }),
                React.createElement("label", null, lf("Don't show this again"))))));
    return _confirmAsync({
        header: lf("File Transfer"),
        jsx,
        hasCloseIcon: true,
        nonEscapable: true,
        hideCancel: true,
        hideAgree: false,
        agreeLbl: lf("Done"),
        agreeIcon: "checkmark",
        className: "downloaddialog",
        buttons: [
            {
                label: lf("Download Again"),
                icon: "download",
                className: "lightgrey",
                url,
                fileName: fn
            }
        ]
    }).then(() => {
        // Pass
    });
}
exports.showFileTransferDialogAsync = showFileTransferDialogAsync;
async function showUsbPairingDialogAsync() {
    if (!confirmAsync || skipUsbPairingDialog)
        return Promise.resolve(true);
    const jsx = (React.createElement("div", { style: { padding: "0.25rem 0" } },
        React.createElement("p", { style: { marginBottom: "1.2rem" } },
            jsxLF(lf("USB download uses {0}. Your browser will ask for permission to connect to your EV3 brick."), React.createElement("strong", null, "'WebHID'")),
            React.createElement("br", null),
            lf("This is the fastest download method with speeds around 130–230 KB/s.")),
        React.createElement("div", { className: "ui two column grid stackable", style: { alignItems: "center" } },
            React.createElement("div", { className: "six wide column", style: { textAlign: "center" } },
                React.createElement("img", { className: "ui image", src: "/pxt-ev3/static/download/connect.svg", style: {
                        maxHeight: "115px",
                        maxWidth: "100%",
                        margin: "0 auto",
                        display: "inline-block"
                    } })),
            React.createElement("div", { className: "ten wide column" },
                React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
                    React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "1"),
                    React.createElement("div", null,
                        React.createElement("strong", null, lf("Connect EV3 brick")),
                        React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, jsxLF(lf("Connect the {0} cable to the {1} port on top of the EV3 and make sure the brick is turned on. When connected, {2} appears next to the battery icon on the brick screen."), React.createElement("strong", null, "'miniUSB'"), React.createElement("strong", null, "'PC'"), React.createElement("strong", null, "'USB'"))),
                        React.createElement("div", { style: { fontSize: "15px", marginTop: "0.35rem", color: "var(--pxt-neutral-foreground1, #5e5e5e)" } }, jsxLF(lf("If {0} or other apps (e.g., {1}) are open on the EV3, close them before downloading."), React.createElement("strong", null, "'Port View'"), React.createElement("strong", null, "'Motor Control'"))))),
                React.createElement("div", { style: { display: "flex", alignItems: "flex-start" } },
                    React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "2"),
                    React.createElement("div", null,
                        React.createElement("strong", null, lf("Select device in browser")),
                        React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, jsxLF(lf("When prompted by the browser, select {0} and click {1}."), React.createElement("strong", null, "'Xfer data to and from EV3 brick'"), React.createElement("strong", null,
                            "'",
                            lf("Connect"),
                            "'"))))))),
        React.createElement("div", { style: { marginTop: "1.5rem", color: "var(--pxt-neutral-foreground1, #5e5e5e)" } },
            React.createElement("i", { className: "info circle icon" }),
            " ",
            jsxLF(lf("USB allows uploading to a custom folder specified in {0}."), React.createElement("strong", null,
                "'",
                lf("Project Settings"),
                "'"))),
        React.createElement("div", { style: { marginTop: "1.5rem" } },
            React.createElement("div", { className: "ui toggle checkbox" },
                React.createElement("input", { type: "checkbox", onChange: e => {
                        skipUsbPairingDialog = e.currentTarget.checked;
                    } }),
                React.createElement("label", null, lf("Don't show this again"))))));
    return confirmAsync({
        header: lf("USB WebHID connection"),
        jsx,
        hasCloseIcon: true,
        nonEscapable: true,
        hideCancel: true,
        hideAgree: false,
        agreeLbl: lf("Connect"),
        agreeIcon: "usb",
        className: "downloaddialog",
        buttons: [{
                label: lf("Help"),
                icon: "question circle",
                className: "lightgrey",
                url: pxt.appTarget.appTheme.usbDocs || "/usb"
            }]
    }).then(result => result === 1);
}
exports.showUsbPairingDialogAsync = showUsbPairingDialogAsync;
async function showBluetoothPairingDialogAsync() {
    if (!confirmAsync || skipBluetoothPairingDialog)
        return Promise.resolve(true);
    const jsx = (React.createElement("div", { style: { padding: "0.25rem 0" } },
        React.createElement("p", { style: { marginBottom: "1.2rem" } },
            jsxLF(lf("Bluetooth download uses {0}. Your browser will ask you to select a serial port."), React.createElement("strong", null, "'Web Serial'")),
            React.createElement("br", null),
            lf("Download speed is around 30–40 KB/s, which is slower than 'USB WebHID'.")),
        React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
            React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "1"),
            React.createElement("div", null,
                React.createElement("strong", null, lf("Turn on and pair EV3")),
                React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, lf("Make sure your EV3 is turned on and already paired with your computer in Bluetooth settings.")))),
        React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
            React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "2"),
            React.createElement("div", null,
                React.createElement("strong", null, lf("Close conflicting apps and pop-ups")),
                React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, jsxLF(lf("Close applications that may be using the Bluetooth connection, such as {0}, {1}, or other BrickCode tabs. If {2} or other apps (e.g., {3}) are open on the EV3 brick, close them before downloading."), React.createElement("strong", null, "'EV3 Lab'"), React.createElement("strong", null, "'EV3 Classroom'"), React.createElement("strong", null, "'Port View'"), React.createElement("strong", null, "'Motor Control'"))),
                React.createElement("div", { style: { fontSize: "15px", marginTop: "0.35rem", color: "var(--pxt-neutral-foreground1, #5e5e5e)" } }, lf("Make sure no pop-up windows are open on the EV3, as they will prevent the downloaded app from launching.")))),
        React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
            React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "3"),
            React.createElement("div", null,
                React.createElement("strong", null, lf("Select EV3 port in browser")),
                React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, lf("When prompted by the browser, select the serial port with the name of your EV3.")),
                pxt.BrowserUtils.isWindows() && (React.createElement("div", { style: { fontSize: "15px", marginTop: "0.35rem", color: "var(--pxt-neutral-foreground1, #5e5e5e)" } }, jsxLF(lf("On Windows, if your EV3 name is not shown, select the {0} port (found in: {1} > {2} > {3} > {4})."), React.createElement("strong", null,
                    "'",
                    lf("Outgoing"),
                    "'"), React.createElement("strong", null, lf("Bluetooth & devices")), React.createElement("strong", null, lf("Devices")), React.createElement("strong", null, lf("More Bluetooth settings")), React.createElement("strong", null, lf("COM Ports"))))),
                React.createElement("div", { style: { fontSize: "15px", marginTop: "0.35rem", color: "var(--pxt-neutral-foreground1, #5e5e5e)" } }, lf("Do not select unrelated COM ports or USB devices. If the EV3 does not respond, try selecting a different Bluetooth serial port.")))),
        React.createElement("div", { style: { marginTop: "1.5rem", color: "var(--pxt-neutral-foreground1, #5e5e5e)" } },
            React.createElement("i", { className: "info circle icon" }),
            " ",
            jsxLF(lf("Bluetooth allows uploading to a custom folder specified in {0}."), React.createElement("strong", null,
                "'",
                lf("Project Settings"),
                "'"))),
        React.createElement("div", { style: { marginTop: "1.5rem" } },
            React.createElement("div", { className: "ui toggle checkbox" },
                React.createElement("input", { type: "checkbox", onChange: e => {
                        skipBluetoothPairingDialog = e.currentTarget.checked;
                    } }),
                React.createElement("label", null, lf("Don't show this again"))))));
    return confirmAsync({
        header: lf("Bluetooth Web Serial connection"),
        jsx,
        hasCloseIcon: true,
        nonEscapable: true,
        hideCancel: true,
        hideAgree: false,
        agreeLbl: lf("Connect"),
        agreeIcon: "bluetooth",
        className: "downloaddialog",
        buttons: [{
                label: lf("Help"),
                icon: "question circle",
                className: "lightgrey",
                url: "/bluetooth"
            }]
    }).then(result => result === 1);
}
function showEv3ConnectionFailedDialogAsync(transportType) {
    if (!confirmAsync)
        return Promise.resolve(ConnectionFailedAction.Cancel);
    const isUsb = transportType === deploy_1.DeployTransport.UsbWebHid;
    let selectedAction = ConnectionFailedAction.Cancel;
    const jsx = (React.createElement("div", null,
        React.createElement("p", { style: { marginBottom: "1.2rem" } }, isUsb
            ? lf("EV3 was not recognized or is still connecting. Your computer may take a few seconds to configure the USB device after connecting.")
            : lf("The serial port opened, but your EV3 is not responding. Make sure the correct serial port was selected and the EV3 is on the main menu.")),
        React.createElement("div", null, isUsb ? (React.createElement("div", null,
            React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
                React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "1"),
                React.createElement("div", null,
                    React.createElement("strong", null, lf("Just reconnected?")),
                    React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, lf("Wait 2–3 seconds for your computer to detect the brick, then click 'Retry'.")))),
            React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
                React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "2"),
                React.createElement("div", null,
                    React.createElement("strong", null, lf("Check the cable")),
                    React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, jsxLF(lf("Make sure the {0} cable is firmly plugged into the {1} port on the top of the EV3 and into your computer."), React.createElement("strong", null, "'miniUSB'"), React.createElement("strong", null, "'PC'"))))),
            React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
                React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "3"),
                React.createElement("div", null,
                    React.createElement("strong", null, lf("Check EV3 power")),
                    React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, lf("Verify that the EV3 brick is turned on and ready.")))))) : (React.createElement("div", null,
            React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
                React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "1"),
                React.createElement("div", null,
                    React.createElement("strong", null, lf("Check selected serial port")),
                    React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, jsxLF(lf("Make sure you selected the outgoing Bluetooth serial port for your EV3 (not the incoming port or another robot). Click {0} to choose a different port."), React.createElement("strong", null,
                        "'",
                        lf("Reselect Device"),
                        "'"))))),
            React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
                React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "2"),
                React.createElement("div", null,
                    React.createElement("strong", null, lf("Return to main menu")),
                    React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, jsxLF(lf("If {0} is open or a program was started before connecting, press the {1} button on the EV3 to return to the main menu."), React.createElement("strong", null, "'Port View'"), React.createElement("strong", null,
                        "'",
                        lf("Back"),
                        "'"))))),
            React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
                React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "3"),
                React.createElement("div", null,
                    React.createElement("strong", null, lf("Close other apps")),
                    React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, jsxLF(lf("Close {0}, {1}, or other browser tabs that may be using the Bluetooth serial connection."), React.createElement("strong", null, "'EV3 Lab'"), React.createElement("strong", null, "'EV3 Classroom'"))))))))));
    return confirmAsync({
        header: lf("Could not connect to EV3"),
        className: "downloaddialog",
        hasCloseIcon: true,
        nonEscapable: true,
        hideCancel: true,
        hideAgree: false,
        agreeLbl: lf("Retry"),
        agreeIcon: "repeat",
        jsx,
        buttons: [
            {
                label: lf("Reselect Device"),
                icon: "exchange",
                className: "lightgrey",
                onclick: () => {
                    selectedAction = ConnectionFailedAction.ReselectDevice;
                }
            }
        ]
    }).then(result => {
        if (selectedAction === ConnectionFailedAction.ReselectDevice) {
            return ConnectionFailedAction.ReselectDevice;
        }
        if (result === 1) {
            return ConnectionFailedAction.Retry;
        }
        return ConnectionFailedAction.Cancel;
    });
}
exports.showEv3ConnectionFailedDialogAsync = showEv3ConnectionFailedDialogAsync;
function showBluetoothConnectionStuckDialogAsync() {
    if (!confirmAsync)
        return Promise.resolve(ConnectionFailedAction.Cancel);
    let selectedAction = ConnectionFailedAction.Cancel;
    const jsx = (React.createElement("div", null,
        React.createElement("p", { style: { marginBottom: "1.2rem" } }, lf("Could not open the Bluetooth connection with your EV3. The brick may be turned off, Bluetooth may be disabled, or the connection timed out.")),
        React.createElement("div", null,
            React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
                React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "1"),
                React.createElement("div", null,
                    React.createElement("strong", null, lf("Check EV3 power and Bluetooth")),
                    React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, lf("Make sure your EV3 brick is turned on, in range, and Bluetooth is enabled in the EV3 settings.")))),
            React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
                React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "2"),
                React.createElement("div", null,
                    React.createElement("strong", null, lf("Check or redo pairing")),
                    React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, jsxLF(lf("Check {0} > {1} > {2} on your EV3. If your computer is not listed, or if EV3 asks {3}, the pairing was lost. Remove EV3 in your computer's Bluetooth settings and pair it again."), React.createElement("strong", null, "Settings"), React.createElement("strong", null, "Bluetooth"), React.createElement("strong", null, "Connections"), React.createElement("strong", null, "'Connect?'"))))),
            React.createElement("div", { style: { marginBottom: "0.9rem", display: "flex", alignItems: "flex-start" } },
                React.createElement("span", { className: "ui yellow circular label", style: { flexShrink: 0, marginTop: "0.15em" } }, "3"),
                React.createElement("div", null,
                    React.createElement("strong", null, lf("Restart Bluetooth")),
                    React.createElement("div", { style: { fontSize: "15px", marginTop: "0.25rem" } }, jsxLF(lf("Turn Bluetooth off and on in the EV3 settings or on your computer to reset the radio channel, then click {0}."), React.createElement("strong", null,
                        "'",
                        lf("Retry"),
                        "'"))))))));
    return confirmAsync({
        header: lf("Could not connect over Bluetooth"),
        className: "downloaddialog",
        hasCloseIcon: true,
        nonEscapable: true,
        hideCancel: true,
        hideAgree: false,
        agreeLbl: lf("Retry"),
        agreeIcon: "repeat",
        jsx,
        buttons: [
            {
                label: lf("Reselect Device"),
                icon: "exchange",
                className: "lightgrey",
                onclick: () => {
                    selectedAction = ConnectionFailedAction.ReselectDevice;
                }
            }
        ]
    }).then(result => {
        if (selectedAction === ConnectionFailedAction.ReselectDevice) {
            return ConnectionFailedAction.ReselectDevice;
        }
        if (result === 1) {
            return ConnectionFailedAction.Retry;
        }
        return ConnectionFailedAction.Cancel;
    });
}
exports.showBluetoothConnectionStuckDialogAsync = showBluetoothConnectionStuckDialogAsync;

},{"./deploy":1,"./extension":3,"react":17}],3:[function(require,module,exports){
"use strict";
/// <reference path="../node_modules/pxt-core/localtypings/pxtarget.d.ts" />
/// <reference path="../node_modules/pxt-core/built/pxtcompiler.d.ts" />
/// <reference path="../node_modules/pxt-core/built/pxtlib.d.ts" />
/// <reference path="../node_modules/pxt-core/localtypings/pxteditor.d.ts"/>
/// <reference path="../node_modules/pxt-core/built/pxtsim.d.ts"/>
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectView = void 0;
const deploy_1 = require("./deploy");
const dialogs_1 = require("./dialogs");
const shareUrl_1 = require("./shareUrl");
const patch = require("./patch");
let projectPxtJson;
async function loadProjectPxtJson(view) {
    var _a, _b, _c;
    const mainEditor = view.editor || view.blocksEditor;
    if ((_c = (_b = (_a = mainEditor === null || mainEditor === void 0 ? void 0 : mainEditor.currFile) === null || _a === void 0 ? void 0 : _a.epkg) === null || _b === void 0 ? void 0 : _b.files) === null || _c === void 0 ? void 0 : _c["pxt.json"]) {
        projectPxtJson = JSON.parse(mainEditor.currFile.epkg.files["pxt.json"].content);
        return true;
    }
    return false;
}
async function getDownloadFileName() {
    const pxtJson = await window.getPxtJson();
    const projectName = (pxtJson === null || pxtJson === void 0 ? void 0 : pxtJson.name) || "Untitled";
    const filter = pxt.appTarget.appTheme.fileNameExclusiveFilter;
    if (filter && new RegExp(filter).test(projectName))
        return "Untitled";
    return projectName;
}
pxt.editor.initExtensionsAsync = function (opts) {
    pxt.debug('loading pxt-ev3 target extensions...');
    exports.projectView = opts.projectView;
    (0, shareUrl_1.initShareUrlOverride)(exports.projectView);
    loadProjectPxtJson(exports.projectView).catch(console.error);
    const res = {
        blocklyPatch: patch.patchBlocks,
        deployAsync: deploy_1.deployCoreAsync,
        initAsync: async ({ confirmAsync }) => {
            (0, dialogs_1.setConfirmAsync)(confirmAsync);
        },
        onDownloadButtonClick: async () => {
            if ((0, deploy_1.isDeployTransportSelected)())
                return exports.projectView.compile();
            await (0, dialogs_1.showDownloadDialogAsync)(await getDownloadFileName());
        },
        showUploadInstructionsAsync: (fn, url, confirmAsync) => {
            return (0, dialogs_1.showFileTransferDialogAsync)(fn, url, confirmAsync);
        },
        getDownloadMenuItems: () => [
            /*
            {
                text: lf("Download as File"),
                icon: "download",
                className: "file-download",
                onClick: () => {
                    pxt.tickEvent("upload.fileTransfer");
                    setUseFileTransfer();
                    return projectView.compile();
                }
            },
            */
            (0, deploy_1.isDeployTransportSelected)() && {
                text: lf("Upload Method"),
                icon: "exchange",
                className: "upload-method",
                onClick: async () => {
                    (0, deploy_1.resetDeployTransport)();
                    (0, dialogs_1.resetFileTransferDialog)();
                    (0, dialogs_1.resetBluetoothPairingDialog)();
                    (0, dialogs_1.resetUsbPairingDialog)();
                    return (0, dialogs_1.showDownloadDialogAsync)(await getDownloadFileName());
                }
            },
            {
                text: lf("Help"),
                icon: "help",
                className: "upload-help",
                onClick: () => {
                    window.open("/troubleshoot", "_blank");
                }
            }
        ].filter(Boolean)
    };
    return Promise.resolve(res);
};
// Expose helpers for retrieving the latest project pxt.json from the editor.
// The project configuration is cached in projectPxtJson and must be reloaded before it is returned.
window.reloadProjectPxtJson = async () => await loadProjectPxtJson(exports.projectView);
window.getPxtJson = async () => {
    await window.reloadProjectPxtJson();
    return projectPxtJson;
};

},{"./deploy":1,"./dialogs":2,"./patch":4,"./shareUrl":5}],4:[function(require,module,exports){
"use strict";
/// <reference path="../node_modules/pxt-core/built/pxtlib.d.ts" />
Object.defineProperty(exports, "__esModule", { value: true });
exports.patchBlocks = void 0;
/**
 * Applies target-version XML migrations when importing or upgrading Blockly workspaces.
 */
function patchBlocks(pkgTargetVersion, dom) {
    if (!dom || !dom.ownerDocument)
        return;
    if (pxt.semver.strcmp(pkgTargetVersion || "0.0.0", "1.6.0") < 0) {
        // Variable motor port params: convert <field> into <value><shadow><field>
        /*
        <block type="motorRun">
            <field name="motor">motors.largeA</field>
        </block>

        converts to

        <block type="motorRun">
            <value name="motor">
                <shadow type="allMotorsPicker">
                    <field name="motor">motors.largeA</field>
                </shadow>
            </value>
        </block>
        */
        // MotorBase (universal motor methods -> allMotorsPicker)
        replaceFieldWithShadow(dom, [
            "outputMotorSetBrakeMode",
            "outputMotorSetPauseMode",
            "motorSetInverted",
            "motorSetBrakeSettleTime",
            "motorRun",
            "motorSchedule",
            "outputMotorsetRunRamp",
            "outputMotorSetRegulated",
            "motorPauseUntilRead",
        ], "motor", "allMotorsPicker", "motor");
        replaceFieldWithShadow(dom, ["motorStop", "motorReset"], "motors", "allMotorsPicker", "motor");
        // Motor (single motor methods -> motorPicker)
        replaceFieldWithShadow(dom, ["motorSpeed", "motorAngle", "motorClearCount", "motorPauseUntilStall"], "motor", "motorPicker", "motor");
        // SynchedMotorPair (motor pair methods -> motorPairPicker)
        replaceFieldWithShadow(dom, ["motorPairTank"], "motors", "motorPairPicker", "motors");
        replaceFieldWithShadow(dom, ["motorPairSteer"], "chassis", "motorPairPicker", "motors");
    }
}
exports.patchBlocks = patchBlocks;
function replaceFieldWithShadow(dom, blockTypes, fieldName, shadowType, shadowFieldName) {
    const selector = blockTypes.map(t => `block[type=${t}],shadow[type=${t}]`).join(",");
    pxt.U.toArray(dom.querySelectorAll(selector)).forEach(node => {
        const oldField = getField(node, fieldName);
        if (!oldField || getValue(node, fieldName))
            return;
        const doc = node.ownerDocument;
        const ns = node.namespaceURI;
        const valueNode = ns ? doc.createElementNS(ns, "value") : doc.createElement("value");
        valueNode.setAttribute("name", fieldName);
        const shadowNode = ns ? doc.createElementNS(ns, "shadow") : doc.createElement("shadow");
        shadowNode.setAttribute("type", shadowType);
        const shadowFieldNode = ns ? doc.createElementNS(ns, "field") : doc.createElement("field");
        shadowFieldNode.setAttribute("name", shadowFieldName);
        shadowFieldNode.textContent = oldField.textContent;
        shadowNode.appendChild(shadowFieldNode);
        valueNode.appendChild(shadowNode);
        node.replaceChild(valueNode, oldField);
    });
}
function getField(parent, name) {
    return getFieldOrValue(parent, name, true);
}
function getValue(parent, name) {
    return getFieldOrValue(parent, name, false);
}
function getFieldOrValue(parent, name, isField) {
    const nodeType = isField ? "field" : "value";
    for (let i = 0; i < parent.children.length; i++) {
        const child = parent.children.item(i);
        if (child && child.localName === nodeType && child.getAttribute("name") === name) {
            return child;
        }
    }
    return undefined;
}

},{}],5:[function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initShareUrlOverride = void 0;
/**
 * Returns true when the editor is served from a local/private origin where
 * shared links pointing back to the current host would not work for others.
 */
function isLocalOrigin() {
    const { hostname, protocol } = window.location;
    return protocol === "file:"
        || hostname === "localhost"
        || hostname === "127.0.0.1"
        || hostname === "::1"
        || hostname === "[::1]"
        || hostname === "0.0.0.0"
        || /^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname)
        || hostname.endsWith(".local");
}
/**
 * Resolves the base directory URL of the currently running editor page.
 */
function getCurrentOriginUrl() {
    try {
        return new URL("./", window.location.href).href;
    }
    catch (e) {
        return window.location.origin + "/";
    }
}
/**
 * Returns the public base URL to use in shared project links.
 * On local origins, falls back to the target's configured public homeUrl or
 * embedUrl (filtering out relative routes such as "/" set by `pxt staticpkg`).
 */
function getEditorBaseUrl() {
    var _a, _b, _c, _d;
    if (isLocalOrigin()) {
        const candidates = [
            (_b = (_a = pxt.appTarget) === null || _a === void 0 ? void 0 : _a.appTheme) === null || _b === void 0 ? void 0 : _b.homeUrl,
            (_d = (_c = pxt.appTarget) === null || _c === void 0 ? void 0 : _c.appTheme) === null || _d === void 0 ? void 0 : _d.embedUrl
        ];
        for (const url of candidates) {
            if (typeof url === "string" && /^https?:\/\//i.test(url)) {
                return url.endsWith("/") ? url : `${url}/`;
            }
        }
    }
    return getCurrentOriginUrl();
}
/**
 * Builds the static share preview page URL (`<editorBase>share/#<pubId>`).
 */
function buildSharePageUrl(pubId) {
    return `${getEditorBaseUrl()}share/#${pubId}`;
}
/**
 * Rewrites a standard makecode.com share URL into `<editorBase>share/#<id>`.
 */
function rewriteShareUrl(url) {
    if (typeof url !== "string")
        return url;
    const match = url.match(/^https?:\/\/(?:www\.)?makecode\.com\/([a-zA-Z0-9_-]+)\/?$/);
    if (!match)
        return url;
    return buildSharePageUrl(match[1]);
}
/**
 * Overrides projectView.getShareUrl (with fallback to publishAsync) and
 * pxt.Cloud.parseScriptId so shareable links point to the static share preview
 * page (`share/#<id>`) and can also be imported back via URL.
 */
function initShareUrlOverride(projectView) {
    const view = projectView;
    if (!view || view.__shareUrlPatched)
        return;
    view.__shareUrlPatched = true;
    const cloud = pxt.Cloud;
    if (cloud && typeof cloud.parseScriptId === "function" && !cloud.__shareUrlPatched) {
        cloud.__shareUrlPatched = true;
        const origParseScriptId = cloud.parseScriptId.bind(cloud);
        cloud.parseScriptId = (uri) => {
            const parsed = origParseScriptId(uri);
            if (parsed)
                return parsed;
            if (typeof uri === "string") {
                const match = uri.trim().match(/^https?:\/\/[^/]+(?:\/[^#?]*)?\/(?:share\/)?(?:#(?:pub:|sandbox:)?|\?(?:id|pub)=)(_[a-zA-Z0-9_-]{6,}|S?\d{5}-\d{5}-\d{5}-\d{5})$/i);
                if (match)
                    return match[1];
            }
            return undefined;
        };
    }
    if (typeof view.getShareUrl === "function") {
        const origGetShareUrl = view.getShareUrl.bind(view);
        view.getShareUrl = async (pubId, persistent) => {
            const shareData = await origGetShareUrl(pubId, persistent);
            if (shareData && pubId) {
                shareData.url = buildSharePageUrl(pubId);
            }
            return shareData;
        };
        return;
    }
    if (typeof view.publishAsync === "function") {
        const origPublishAsync = view.publishAsync.bind(view);
        view.publishAsync = async (...args) => {
            const shareData = await origPublishAsync(...args);
            if (shareData && typeof shareData.url === "string") {
                shareData.url = rewriteShareUrl(shareData.url);
            }
            return shareData;
        };
    }
}
exports.initShareUrlOverride = initShareUrlOverride;

},{}],6:[function(require,module,exports){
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

},{"./webhid":7,"./webserial":8,"./wrap":9}],7:[function(require,module,exports){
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

},{}],8:[function(require,module,exports){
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

},{}],9:[function(require,module,exports){
"use strict";
/**
 * See
 * https://www.lego.com/cdn/cs/set/assets/blt6879b00ae6951482/LEGO_MINDSTORMS_EV3_Communication_Developer_Kit.pdf
 * https://github.com/mindboards/ev3sources/blob/master/lms2012/lms2012/source/bytecodes.h#L146
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ev3Wrapper = void 0;
var HF2 = pxt.HF2;
var U = pxt.U;
const runTemplate = "C00882010084XX0060640301606400";
const cmdPxtMagic = 0x3d3f; // Magic value identifying custom PXT packets
const directCommand = 0x00; // Command Type: Direct command, reply required
const systemCommand = 0x01; // Command Type: System command, reply required
const directCommandNoReply = 0x80; // Command Type: Direct command, reply not required
const customCommand = 0x3f; // Command Type: Custom command (magic command, low byte of cmdPxtMagic 0x3d3f)
const directCommandReply = 0x02; // Reply type: Direct command reply
const systemCommandReply = 0x03; // Reply type: System command reply OK
const directCommandReplyError = 0x04; // // Reply type: Direct command reply ERROR
const systemCommandReplyError = 0x05; // Reply type: System command reply ERROR
const cmdSerial = 0x0001; // Custom command: Stream console.log / serial data from EV3
const cmdStop = 0x0002; // Custom command: Stop currently running PXT app and resume LMS2012
const cmdDmesg = 0x0003; // Custom command: Request dump of runtime debug log (dmesg) buffer
const cmdPing = 0x0004; // Custom command: Healthcheck ping: check if PXT app is currently running
const vmBrickNameSize = 120; // Maximum size of the EV3 brick name in VM memory
const opNop = 0x01; // LEGO VM opcode: No operation
const opComGet = 0xD3; // System command: Get
const getBrickName = 0x0D; // GET subcode Get brick name
let activeLogTag = "EV3";
function log(msg) {
    pxt.log(`${activeLogTag}: ${msg}`);
}
class Ev3Wrapper {
    constructor(io, tag = "EV3") {
        this.io = io;
        this.tag = tag;
        this.msgs = new U.PromiseBuffer();
        this.cmdSeq = U.randomUint32() & 0xffff;
        this.lock = new U.PromiseQueue();
        this.isStreaming = false;
        this.dataDump = /talkdbg=1/.test(window.location.href);
        activeLogTag = this.tag;
        io.onData = buf => {
            buf = buf.slice(0, HF2.read16(buf, 0) + 2);
            if (HF2.read16(buf, 4) == cmdPxtMagic) {
                let code = HF2.read16(buf, 6);
                let payload = buf.slice(8);
                if (code == cmdSerial) {
                    let str = U.uint8ArrayToString(payload);
                    if (U.isNodeJS) {
                        pxt.debug("SERIAL: " + str.replace(/\n+$/, ""));
                    }
                    else {
                        window.postMessage({
                            type: 'SERIAL',
                            id: 'n/a',
                            data: str
                        }, "*");
                    }
                }
                else {
                    pxt.debug("Magic: " + code + ": " + U.toHex(payload));
                }
                return;
            }
            if (this.dataDump) {
                log("RECV: " + U.toHex(buf));
            }
            this.msgs.push(buf);
        };
    }
    allocCore(addSize, replyType) {
        let len = 5 + addSize;
        let buf = new Uint8Array(len);
        HF2.write16(buf, 0, len - 2); // pktLen
        HF2.write16(buf, 2, this.cmdSeq++); // msgCount
        buf[4] = replyType;
        return buf;
    }
    allocSystem(addSize, cmd, replyType = 1) {
        let buf = this.allocCore(addSize + 1, replyType);
        buf[5] = cmd;
        return buf;
    }
    allocCustom(code, addSize = 0) {
        let buf = this.allocCore(1 + 2 + addSize, 0);
        HF2.write16(buf, 4, cmdPxtMagic);
        HF2.write16(buf, 6, code);
        return buf;
    }
    stopAsync() {
        // log(`Sending PXT app stop command`);
        const buf = this.allocCustom(cmdStop);
        return this.talkAsync(buf, 0, 1500)
            .catch(err => {
            log(`PXT app stop command not acknowledged, sending fallback: ${err}`);
            return this.justSendAsync(buf);
        })
            .then(() => {
            // log(`PXT app stop command completed`);
            return pxt.U.delay(600);
        });
    }
    async tryStopRunningAppAsync() {
        log("Attempting to stop running PXT app...");
        const buf = this.allocCustom(cmdStop);
        try {
            await this.talkAsync(buf, 0, 1000);
            log("PXT app stop acknowledged");
        }
        catch (_a) {
            log("PXT app stop not acknowledged, sending unacknowledged stop command");
            try {
                await this.justSendAsync(buf);
            }
            catch (e) {
                log("Failed to send fallback stop packet: " + e);
            }
        }
        await pxt.U.delay(600);
        return true;
    }
    isEv3ConnectedAsync() {
        const buf = this.allocCore(3, directCommand);
        HF2.write16(buf, 5, 0x0000);
        buf[7] = opNop; // opNop
        return this.talkAsync(buf, 0, 2000)
            .then(resp => {
            if (resp[4] !== 0x02) {
                throw new Error("INVALID_EV3_REPLY");
            }
            log("EV3 is responding");
            return true;
        })
            .catch(() => {
            log("EV3 is not responding");
            return false;
        });
    }
    isPxtAppRunningAsync() {
        const buf = this.allocCustom(cmdPing);
        return this.talkAsync(buf, 0, 1000)
            .then(() => {
            log(`PXT app is responding`);
            return true;
        })
            .catch(() => {
            log(`PXT app is not responding`);
            return false;
        });
    }
    getEv3NameAsync() {
        const req = this.allocCore(7, directCommand);
        HF2.write16(req, 5, vmBrickNameSize); // Global memory size
        req[7] = opComGet; // opCOM_GET
        req[8] = getBrickName; // GET_BRICKNAME
        req[9] = 0x81; // LCX(16)
        req[10] = 0x20;
        req[11] = 0x60; // GVX(0)
        return this.talkAsync(req)
            .then(resp => {
            const nameBytes = resp.slice(5, 5 + vmBrickNameSize);
            const end = nameBytes.indexOf(0);
            const name = U.uint8ArrayToString(end >= 0 ? nameBytes.slice(0, end) : nameBytes);
            log(`Brick name is ${name}`);
            return name;
        });
    }
    dmesgAsync() {
        log(`asking for DMESG buffer`);
        let buf = this.allocCustom(cmdDmesg);
        return this.justSendAsync(buf);
    }
    runAsync(path) {
        let codeHex = runTemplate.replace("XX", U.toHex(U.stringToUint8Array(path)));
        let code = U.fromHex(codeHex);
        let pkt = this.allocCore(2 + code.length, directCommandNoReply);
        HF2.write16(pkt, 5, 0x0800);
        U.memcpy(pkt, 7, code);
        log(`run ${path}`);
        return this.justSendAsync(pkt);
    }
    justSendAsync(buf) {
        return this.lock.enqueue("talk", () => {
            this.msgs.drain();
            if (this.dataDump) {
                log("SEND: " + U.toHex(buf));
            }
            return this.io.sendPacketAsync(buf);
        });
    }
    dumpInputCmd(buf) {
        const replySize = HF2.read16(buf, 0);
        const msgCount = HF2.read16(buf, 2);
        const replyType = buf[4];
        const replyStatus = buf[6];
        let replyTypeMsg = "Unknown";
        switch (replyType) {
            case directCommandReply:
                replyTypeMsg = "Direct command reply";
                break;
            case systemCommandReply:
                replyTypeMsg = "System command reply OK";
                break;
            case directCommandReplyError:
                replyTypeMsg = "Direct command reply ERROR";
                break;
            case systemCommandReplyError:
                replyTypeMsg = "System command reply ERROR";
                break;
        }
        log(`Reply size: ${replySize}, Message counter: ${msgCount}, Reply type: ${replyType} (${replyTypeMsg})`);
        switch (replyStatus) {
            case 0x00:
                log("Reply Status SUCCESS");
                break;
            case 0x01:
                log("Reply Status UNKNOWN_HANDLE");
                break;
            case 0x02:
                log("Reply Status HANDLE_NOT_READY");
                break;
            case 0x03:
                log("Reply Status CORRUPT_FILE");
                break;
            case 0x04:
                log("Reply Status NO_HANDLES_AVAILABLE");
                break;
            case 0x05:
                log("Reply Status NO_PERMISSION");
                break;
            case 0x06:
                log("Reply Status ILLEGAL_PATH");
                break;
            case 0x07:
                log("Reply Status FILE_EXISTS");
                break;
            case 0x08:
                log("Reply Status END_OF_FILE");
                break;
            case 0x09:
                log("Reply Status SIZE_ERROR");
                break;
            case 0x0A:
                log("Reply Status UNKNOWN_ERROR");
                break;
            case 0x0B:
                log("Reply Status ILLEGAL_FILENAME");
                break;
            case 0x0C:
                log("Reply Status ILLEGAL_CONNECTION");
                break;
        }
    }
    dumpOutputCmd(buf) {
        const commandSize = HF2.read16(buf, 0);
        const msgCount = HF2.read16(buf, 2);
        const commandType = buf[4];
        const command = buf[5];
        const magic = HF2.read16(buf, 4);
        let commandTypeMsg = "Unknown";
        switch (commandType) {
            case directCommand:
                commandTypeMsg = "Direct command, reply required";
                break;
            case systemCommand:
                commandTypeMsg = "System command, reply required";
                break;
            case directCommandNoReply:
                commandTypeMsg = "Direct command, reply not required";
                break;
            case customCommand:
                commandTypeMsg = magic == cmdPxtMagic ? "Custom command" : "Unknown";
                break;
        }
        log(`Command size: ${commandSize}, Message counter: ${msgCount}, Command type: ${commandType} (${commandTypeMsg})`);
        if (magic == cmdPxtMagic) {
            const code = HF2.read16(buf, 6);
            switch (code) {
                case cmdSerial:
                    log(`Custom command: Serial data`);
                    break;
                case cmdStop:
                    log(`Custom command: Stop PXT app`);
                    break;
                case cmdDmesg:
                    log(`Custom command: Dump DMESG buffer`);
                    break;
                case cmdPing:
                    log(`Custom command: Ping PXT app`);
                    break;
                default:
                    log(`Custom command: Unknown (${code})`);
                    break;
            }
            return;
        }
        if (commandType == directCommand || commandType == directCommandNoReply) {
            if (buf.length >= 8) {
                const op = buf[7];
                switch (op) {
                    case opNop:
                        log("Direct command: Check EV3 connection");
                        break;
                    case opComGet:
                        if (buf.length >= 9 && buf[8] === getBrickName) {
                            log("Direct command: Get brick name");
                        }
                        else {
                            log("Direct command: Com get");
                        }
                        break;
                    case 0xC0:
                        log("Direct command: Start program");
                        break;
                    default:
                        log(`Direct command: Opcode (0x${op.toString(16)})`);
                        break;
                }
            }
            return;
        }
        switch (command) {
            case 0x92:
                log("System command: Begin file download");
                break;
            case 0x93:
                log("System command: Continue file download");
                break;
            case 0x94:
                log("System command: Begin file upload");
                break;
            case 0x95:
                log("System command: Continue file upload");
                break;
            case 0x96:
                log("System command: Begin get bytes from a file (while writing to the file)");
                break;
            case 0x97:
                log("System command: Continue get byte from a file (while writing to the file)");
                break;
            case 0x98:
                log("System command: Close file handle");
                break;
            case 0x99:
                log("System command: List files");
                break;
            case 0x9A:
                log("System command: Continue list files");
                break;
            case 0x9B:
                log("System command: Create directory");
                break;
            case 0x9C:
                log("System command: Delete");
                break;
            case 0x9D:
                log("System command: List handles");
                break;
            case 0x9E:
                log("System command: Write to mailbox");
                break;
            case 0x9F:
                log("System command: Transfer trusted pin code to brick");
                break;
            case 0xA0:
                log("System command: Restart the brick in Firmware update mode");
                break;
        }
    }
    talkAsync(buf, altResponse = 0, timeout = 5000) {
        return this.lock.enqueue("talk", () => {
            this.msgs.drain();
            if (this.dataDump) {
                log("TALK: " + U.toHex(buf));
            }
            this.dumpOutputCmd(buf);
            return this.io.sendPacketAsync(buf)
                .then(() => {
                return this.msgs.shiftAsync(timeout);
            })
                .then(resp => {
                this.dumpInputCmd(resp);
                if (resp[2] != buf[2] || resp[3] != buf[3]) {
                    U.userError("msg count de-sync");
                }
                if (buf[4] == 1) {
                    if (altResponse != -1 && resp[5] != buf[5]) {
                        U.userError("cmd de-sync");
                    }
                    if (altResponse != -1 && resp[6] != 0 && resp[6] != altResponse) {
                        U.userError("cmd error: " + resp[6]);
                    }
                }
                return resp;
            });
        });
    }
    flashAsync(path, file) {
        log(`Write ${file.length} bytes to ${path}`);
        const startTime = Date.now();
        let handle = -1;
        let loopAsync = (pos) => {
            if (pos >= file.length)
                return Promise.resolve();
            let size = file.length - pos;
            if (size > 1000) {
                size = 1000;
            }
            let upl = this.allocSystem(1 + size, 0x93, 0x1);
            upl[6] = handle;
            U.memcpy(upl, 6 + 1, file, pos, size);
            return this.talkAsync(upl, 8) // 8=EOF
                .then(() => loopAsync(pos + size));
        };
        let begin = this.allocSystem(4 + path.length + 1, 0x92);
        HF2.write32(begin, 6, file.length); // fileSize
        U.memcpy(begin, 10, U.stringToUint8Array(path));
        return this.lock.enqueue("file", () => this.talkAsync(begin)
            .then(resp => {
            handle = resp[7];
            return loopAsync(0);
        })
            .then(() => {
            const elapsed = (Date.now() - startTime) / 1000;
            const speed = (file.length / 1024 / (elapsed || 0.001)).toFixed(1);
            const fileName = path.split("/").pop() || path;
            log(`Flash completed (${fileName}): ${file.length} bytes in ${elapsed.toFixed(2)}s (${speed} KB/s)`);
        }));
    }
    lsAsync(path) {
        let lsReq = this.allocSystem(2 + path.length + 1, 0x99);
        HF2.write16(lsReq, 6, 1024); // maxRead
        U.memcpy(lsReq, 8, U.stringToUint8Array(path));
        return this.talkAsync(lsReq, 8)
            .then(resp => U.uint8ArrayToString(resp.slice(12))
            .split(/\n/)
            .filter(s => !!s)
            .map(s => {
            let m = /^([A-F0-9]+) ([A-F0-9]+) ([^\/]*)$/.exec(s);
            if (m) {
                return {
                    md5: m[1],
                    size: parseInt(m[2], 16),
                    name: m[3]
                };
            }
            return {
                name: s.replace(/\/$/, "")
            };
        }));
    }
    rmAsync(path) {
        log(`rm ${path}`);
        let rmReq = this.allocSystem(path.length + 1, 0x9c);
        U.memcpy(rmReq, 6, U.stringToUint8Array(path));
        return this.talkAsync(rmReq, 5)
            .then(resp => { });
    }
    streamFileOnceAsync(path, cb) {
        let fileSize = 0;
        let filePtr = 0;
        let handle = -1;
        let resp = (buf) => {
            if (buf[6] == 2) { // Handle not ready - file is missing
                this.isStreaming = false;
                return Promise.resolve();
            }
            if (buf[6] != 0 && buf[6] != 8) {
                U.userError("bad response when streaming file: " + buf[6] + " " + U.toHex(buf));
            }
            this.isStreaming = true;
            fileSize = HF2.read32(buf, 7);
            if (handle == -1) {
                handle = buf[11];
                log(`stream on, handle=${handle}`);
            }
            let data = buf.slice(12);
            filePtr += data.length;
            if (data.length > 0) {
                cb(data);
            }
            if (buf[6] == 8) { // End of file
                this.isStreaming = false;
                return this.rmAsync(path);
            }
            let contFileReq = this.allocSystem(1 + 2, 0x97);
            HF2.write16(contFileReq, 7, 1000); // maxRead
            contFileReq[6] = handle;
            return pxt.U.delay(data.length > 0 ? 0 : 500)
                .then(() => this.talkAsync(contFileReq, -1))
                .then(resp);
        };
        let getFileReq = this.allocSystem(2 + path.length + 1, 0x96);
        HF2.write16(getFileReq, 6, 1000); // maxRead
        U.memcpy(getFileReq, 8, U.stringToUint8Array(path));
        return this.talkAsync(getFileReq, -1).then(resp);
    }
    streamFileAsync(path, cb) {
        let loop = () => this.lock.enqueue("file", () => this.streamFileOnceAsync(path, cb))
            .then(() => pxt.U.delay(500))
            .then(loop);
        return loop();
    }
    downloadFileAsync(path, cb) {
        return this.lock.enqueue("file", () => this.streamFileOnceAsync(path, cb));
    }
    initAsync() {
        return Promise.resolve();
    }
    reconnectAsync(first = false) {
        if (first)
            return this.initAsync();
        log(`Reconnect`);
        return this.io.reconnectAsync()
            .then(() => this.initAsync());
    }
    disconnectAsync() {
        log(`Disconnect`);
        return this.io.disconnectAsync();
    }
}
exports.Ev3Wrapper = Ev3Wrapper;

},{}],10:[function(require,module,exports){
/*
object-assign
(c) Sindre Sorhus
@license MIT
*/

'use strict';
/* eslint-disable no-unused-vars */
var getOwnPropertySymbols = Object.getOwnPropertySymbols;
var hasOwnProperty = Object.prototype.hasOwnProperty;
var propIsEnumerable = Object.prototype.propertyIsEnumerable;

function toObject(val) {
	if (val === null || val === undefined) {
		throw new TypeError('Object.assign cannot be called with null or undefined');
	}

	return Object(val);
}

function shouldUseNative() {
	try {
		if (!Object.assign) {
			return false;
		}

		// Detect buggy property enumeration order in older V8 versions.

		// https://bugs.chromium.org/p/v8/issues/detail?id=4118
		var test1 = new String('abc');  // eslint-disable-line no-new-wrappers
		test1[5] = 'de';
		if (Object.getOwnPropertyNames(test1)[0] === '5') {
			return false;
		}

		// https://bugs.chromium.org/p/v8/issues/detail?id=3056
		var test2 = {};
		for (var i = 0; i < 10; i++) {
			test2['_' + String.fromCharCode(i)] = i;
		}
		var order2 = Object.getOwnPropertyNames(test2).map(function (n) {
			return test2[n];
		});
		if (order2.join('') !== '0123456789') {
			return false;
		}

		// https://bugs.chromium.org/p/v8/issues/detail?id=3056
		var test3 = {};
		'abcdefghijklmnopqrst'.split('').forEach(function (letter) {
			test3[letter] = letter;
		});
		if (Object.keys(Object.assign({}, test3)).join('') !==
				'abcdefghijklmnopqrst') {
			return false;
		}

		return true;
	} catch (err) {
		// We don't expect any of the above to throw, but better to be safe.
		return false;
	}
}

module.exports = shouldUseNative() ? Object.assign : function (target, source) {
	var from;
	var to = toObject(target);
	var symbols;

	for (var s = 1; s < arguments.length; s++) {
		from = Object(arguments[s]);

		for (var key in from) {
			if (hasOwnProperty.call(from, key)) {
				to[key] = from[key];
			}
		}

		if (getOwnPropertySymbols) {
			symbols = getOwnPropertySymbols(from);
			for (var i = 0; i < symbols.length; i++) {
				if (propIsEnumerable.call(from, symbols[i])) {
					to[symbols[i]] = from[symbols[i]];
				}
			}
		}
	}

	return to;
};

},{}],11:[function(require,module,exports){
// shim for using process in browser
var process = module.exports = {};

// cached from whatever global is present so that test runners that stub it
// don't break things.  But we need to wrap it in a try catch in case it is
// wrapped in strict mode code which doesn't define any globals.  It's inside a
// function because try/catches deoptimize in certain engines.

var cachedSetTimeout;
var cachedClearTimeout;

function defaultSetTimout() {
    throw new Error('setTimeout has not been defined');
}
function defaultClearTimeout () {
    throw new Error('clearTimeout has not been defined');
}
(function () {
    try {
        if (typeof setTimeout === 'function') {
            cachedSetTimeout = setTimeout;
        } else {
            cachedSetTimeout = defaultSetTimout;
        }
    } catch (e) {
        cachedSetTimeout = defaultSetTimout;
    }
    try {
        if (typeof clearTimeout === 'function') {
            cachedClearTimeout = clearTimeout;
        } else {
            cachedClearTimeout = defaultClearTimeout;
        }
    } catch (e) {
        cachedClearTimeout = defaultClearTimeout;
    }
} ())
function runTimeout(fun) {
    if (cachedSetTimeout === setTimeout) {
        //normal enviroments in sane situations
        return setTimeout(fun, 0);
    }
    // if setTimeout wasn't available but was latter defined
    if ((cachedSetTimeout === defaultSetTimout || !cachedSetTimeout) && setTimeout) {
        cachedSetTimeout = setTimeout;
        return setTimeout(fun, 0);
    }
    try {
        // when when somebody has screwed with setTimeout but no I.E. maddness
        return cachedSetTimeout(fun, 0);
    } catch(e){
        try {
            // When we are in I.E. but the script has been evaled so I.E. doesn't trust the global object when called normally
            return cachedSetTimeout.call(null, fun, 0);
        } catch(e){
            // same as above but when it's a version of I.E. that must have the global object for 'this', hopfully our context correct otherwise it will throw a global error
            return cachedSetTimeout.call(this, fun, 0);
        }
    }


}
function runClearTimeout(marker) {
    if (cachedClearTimeout === clearTimeout) {
        //normal enviroments in sane situations
        return clearTimeout(marker);
    }
    // if clearTimeout wasn't available but was latter defined
    if ((cachedClearTimeout === defaultClearTimeout || !cachedClearTimeout) && clearTimeout) {
        cachedClearTimeout = clearTimeout;
        return clearTimeout(marker);
    }
    try {
        // when when somebody has screwed with setTimeout but no I.E. maddness
        return cachedClearTimeout(marker);
    } catch (e){
        try {
            // When we are in I.E. but the script has been evaled so I.E. doesn't  trust the global object when called normally
            return cachedClearTimeout.call(null, marker);
        } catch (e){
            // same as above but when it's a version of I.E. that must have the global object for 'this', hopfully our context correct otherwise it will throw a global error.
            // Some versions of I.E. have different rules for clearTimeout vs setTimeout
            return cachedClearTimeout.call(this, marker);
        }
    }



}
var queue = [];
var draining = false;
var currentQueue;
var queueIndex = -1;

function cleanUpNextTick() {
    if (!draining || !currentQueue) {
        return;
    }
    draining = false;
    if (currentQueue.length) {
        queue = currentQueue.concat(queue);
    } else {
        queueIndex = -1;
    }
    if (queue.length) {
        drainQueue();
    }
}

function drainQueue() {
    if (draining) {
        return;
    }
    var timeout = runTimeout(cleanUpNextTick);
    draining = true;

    var len = queue.length;
    while(len) {
        currentQueue = queue;
        queue = [];
        while (++queueIndex < len) {
            if (currentQueue) {
                currentQueue[queueIndex].run();
            }
        }
        queueIndex = -1;
        len = queue.length;
    }
    currentQueue = null;
    draining = false;
    runClearTimeout(timeout);
}

process.nextTick = function (fun) {
    var args = new Array(arguments.length - 1);
    if (arguments.length > 1) {
        for (var i = 1; i < arguments.length; i++) {
            args[i - 1] = arguments[i];
        }
    }
    queue.push(new Item(fun, args));
    if (queue.length === 1 && !draining) {
        runTimeout(drainQueue);
    }
};

// v8 likes predictible objects
function Item(fun, array) {
    this.fun = fun;
    this.array = array;
}
Item.prototype.run = function () {
    this.fun.apply(null, this.array);
};
process.title = 'browser';
process.browser = true;
process.env = {};
process.argv = [];
process.version = ''; // empty string to avoid regexp issues
process.versions = {};

function noop() {}

process.on = noop;
process.addListener = noop;
process.once = noop;
process.off = noop;
process.removeListener = noop;
process.removeAllListeners = noop;
process.emit = noop;
process.prependListener = noop;
process.prependOnceListener = noop;

process.listeners = function (name) { return [] }

process.binding = function (name) {
    throw new Error('process.binding is not supported');
};

process.cwd = function () { return '/' };
process.chdir = function (dir) {
    throw new Error('process.chdir is not supported');
};
process.umask = function() { return 0; };

},{}],12:[function(require,module,exports){
(function (process){(function (){
/**
 * Copyright (c) 2013-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

var printWarning = function() {};

if (process.env.NODE_ENV !== 'production') {
  var ReactPropTypesSecret = require('./lib/ReactPropTypesSecret');
  var loggedTypeFailures = {};
  var has = require('./lib/has');

  printWarning = function(text) {
    var message = 'Warning: ' + text;
    if (typeof console !== 'undefined') {
      console.error(message);
    }
    try {
      // --- Welcome to debugging React ---
      // This error was thrown as a convenience so that you can use this stack
      // to find the callsite that caused this warning to fire.
      throw new Error(message);
    } catch (x) { /**/ }
  };
}

/**
 * Assert that the values match with the type specs.
 * Error messages are memorized and will only be shown once.
 *
 * @param {object} typeSpecs Map of name to a ReactPropType
 * @param {object} values Runtime values that need to be type-checked
 * @param {string} location e.g. "prop", "context", "child context"
 * @param {string} componentName Name of the component for error messages.
 * @param {?Function} getStack Returns the component stack.
 * @private
 */
function checkPropTypes(typeSpecs, values, location, componentName, getStack) {
  if (process.env.NODE_ENV !== 'production') {
    for (var typeSpecName in typeSpecs) {
      if (has(typeSpecs, typeSpecName)) {
        var error;
        // Prop type validation may throw. In case they do, we don't want to
        // fail the render phase where it didn't fail before. So we log it.
        // After these have been cleaned up, we'll let them throw.
        try {
          // This is intentionally an invariant that gets caught. It's the same
          // behavior as without this statement except with a better message.
          if (typeof typeSpecs[typeSpecName] !== 'function') {
            var err = Error(
              (componentName || 'React class') + ': ' + location + ' type `' + typeSpecName + '` is invalid; ' +
              'it must be a function, usually from the `prop-types` package, but received `' + typeof typeSpecs[typeSpecName] + '`.' +
              'This often happens because of typos such as `PropTypes.function` instead of `PropTypes.func`.'
            );
            err.name = 'Invariant Violation';
            throw err;
          }
          error = typeSpecs[typeSpecName](values, typeSpecName, componentName, location, null, ReactPropTypesSecret);
        } catch (ex) {
          error = ex;
        }
        if (error && !(error instanceof Error)) {
          printWarning(
            (componentName || 'React class') + ': type specification of ' +
            location + ' `' + typeSpecName + '` is invalid; the type checker ' +
            'function must return `null` or an `Error` but returned a ' + typeof error + '. ' +
            'You may have forgotten to pass an argument to the type checker ' +
            'creator (arrayOf, instanceOf, objectOf, oneOf, oneOfType, and ' +
            'shape all require an argument).'
          );
        }
        if (error instanceof Error && !(error.message in loggedTypeFailures)) {
          // Only monitor this failure once because there tends to be a lot of the
          // same error.
          loggedTypeFailures[error.message] = true;

          var stack = getStack ? getStack() : '';

          printWarning(
            'Failed ' + location + ' type: ' + error.message + (stack != null ? stack : '')
          );
        }
      }
    }
  }
}

/**
 * Resets warning cache when testing.
 *
 * @private
 */
checkPropTypes.resetWarningCache = function() {
  if (process.env.NODE_ENV !== 'production') {
    loggedTypeFailures = {};
  }
}

module.exports = checkPropTypes;

}).call(this)}).call(this,require('_process'))
},{"./lib/ReactPropTypesSecret":13,"./lib/has":14,"_process":11}],13:[function(require,module,exports){
/**
 * Copyright (c) 2013-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

var ReactPropTypesSecret = 'SECRET_DO_NOT_PASS_THIS_OR_YOU_WILL_BE_FIRED';

module.exports = ReactPropTypesSecret;

},{}],14:[function(require,module,exports){
module.exports = Function.call.bind(Object.prototype.hasOwnProperty);

},{}],15:[function(require,module,exports){
(function (process){(function (){
/** @license React v16.8.3
 * react.development.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';



if (process.env.NODE_ENV !== "production") {
  (function() {
'use strict';

var _assign = require('object-assign');
var checkPropTypes = require('prop-types/checkPropTypes');

// TODO: this is special because it gets imported during build.

var ReactVersion = '16.8.3';

// The Symbol used to tag the ReactElement-like types. If there is no native Symbol
// nor polyfill, then a plain number is used for performance.
var hasSymbol = typeof Symbol === 'function' && Symbol.for;

var REACT_ELEMENT_TYPE = hasSymbol ? Symbol.for('react.element') : 0xeac7;
var REACT_PORTAL_TYPE = hasSymbol ? Symbol.for('react.portal') : 0xeaca;
var REACT_FRAGMENT_TYPE = hasSymbol ? Symbol.for('react.fragment') : 0xeacb;
var REACT_STRICT_MODE_TYPE = hasSymbol ? Symbol.for('react.strict_mode') : 0xeacc;
var REACT_PROFILER_TYPE = hasSymbol ? Symbol.for('react.profiler') : 0xead2;
var REACT_PROVIDER_TYPE = hasSymbol ? Symbol.for('react.provider') : 0xeacd;
var REACT_CONTEXT_TYPE = hasSymbol ? Symbol.for('react.context') : 0xeace;

var REACT_CONCURRENT_MODE_TYPE = hasSymbol ? Symbol.for('react.concurrent_mode') : 0xeacf;
var REACT_FORWARD_REF_TYPE = hasSymbol ? Symbol.for('react.forward_ref') : 0xead0;
var REACT_SUSPENSE_TYPE = hasSymbol ? Symbol.for('react.suspense') : 0xead1;
var REACT_MEMO_TYPE = hasSymbol ? Symbol.for('react.memo') : 0xead3;
var REACT_LAZY_TYPE = hasSymbol ? Symbol.for('react.lazy') : 0xead4;

var MAYBE_ITERATOR_SYMBOL = typeof Symbol === 'function' && Symbol.iterator;
var FAUX_ITERATOR_SYMBOL = '@@iterator';

function getIteratorFn(maybeIterable) {
  if (maybeIterable === null || typeof maybeIterable !== 'object') {
    return null;
  }
  var maybeIterator = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable[FAUX_ITERATOR_SYMBOL];
  if (typeof maybeIterator === 'function') {
    return maybeIterator;
  }
  return null;
}

/**
 * Use invariant() to assert state which your program assumes to be true.
 *
 * Provide sprintf-style format (only %s is supported) and arguments
 * to provide information about what broke and what you were
 * expecting.
 *
 * The invariant message will be stripped in production, but the invariant
 * will remain to ensure logic does not differ in production.
 */

var validateFormat = function () {};

{
  validateFormat = function (format) {
    if (format === undefined) {
      throw new Error('invariant requires an error message argument');
    }
  };
}

function invariant(condition, format, a, b, c, d, e, f) {
  validateFormat(format);

  if (!condition) {
    var error = void 0;
    if (format === undefined) {
      error = new Error('Minified exception occurred; use the non-minified dev environment ' + 'for the full error message and additional helpful warnings.');
    } else {
      var args = [a, b, c, d, e, f];
      var argIndex = 0;
      error = new Error(format.replace(/%s/g, function () {
        return args[argIndex++];
      }));
      error.name = 'Invariant Violation';
    }

    error.framesToPop = 1; // we don't care about invariant's own frame
    throw error;
  }
}

// Relying on the `invariant()` implementation lets us
// preserve the format and params in the www builds.

/**
 * Forked from fbjs/warning:
 * https://github.com/facebook/fbjs/blob/e66ba20ad5be433eb54423f2b097d829324d9de6/packages/fbjs/src/__forks__/warning.js
 *
 * Only change is we use console.warn instead of console.error,
 * and do nothing when 'console' is not supported.
 * This really simplifies the code.
 * ---
 * Similar to invariant but only logs a warning if the condition is not met.
 * This can be used to log issues in development environments in critical
 * paths. Removing the logging code for production environments will keep the
 * same logic and follow the same code paths.
 */

var lowPriorityWarning = function () {};

{
  var printWarning = function (format) {
    for (var _len = arguments.length, args = Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
      args[_key - 1] = arguments[_key];
    }

    var argIndex = 0;
    var message = 'Warning: ' + format.replace(/%s/g, function () {
      return args[argIndex++];
    });
    if (typeof console !== 'undefined') {
      console.warn(message);
    }
    try {
      // --- Welcome to debugging React ---
      // This error was thrown as a convenience so that you can use this stack
      // to find the callsite that caused this warning to fire.
      throw new Error(message);
    } catch (x) {}
  };

  lowPriorityWarning = function (condition, format) {
    if (format === undefined) {
      throw new Error('`lowPriorityWarning(condition, format, ...args)` requires a warning ' + 'message argument');
    }
    if (!condition) {
      for (var _len2 = arguments.length, args = Array(_len2 > 2 ? _len2 - 2 : 0), _key2 = 2; _key2 < _len2; _key2++) {
        args[_key2 - 2] = arguments[_key2];
      }

      printWarning.apply(undefined, [format].concat(args));
    }
  };
}

var lowPriorityWarning$1 = lowPriorityWarning;

/**
 * Similar to invariant but only logs a warning if the condition is not met.
 * This can be used to log issues in development environments in critical
 * paths. Removing the logging code for production environments will keep the
 * same logic and follow the same code paths.
 */

var warningWithoutStack = function () {};

{
  warningWithoutStack = function (condition, format) {
    for (var _len = arguments.length, args = Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) {
      args[_key - 2] = arguments[_key];
    }

    if (format === undefined) {
      throw new Error('`warningWithoutStack(condition, format, ...args)` requires a warning ' + 'message argument');
    }
    if (args.length > 8) {
      // Check before the condition to catch violations early.
      throw new Error('warningWithoutStack() currently supports at most 8 arguments.');
    }
    if (condition) {
      return;
    }
    if (typeof console !== 'undefined') {
      var argsWithFormat = args.map(function (item) {
        return '' + item;
      });
      argsWithFormat.unshift('Warning: ' + format);

      // We intentionally don't use spread (or .apply) directly because it
      // breaks IE9: https://github.com/facebook/react/issues/13610
      Function.prototype.apply.call(console.error, console, argsWithFormat);
    }
    try {
      // --- Welcome to debugging React ---
      // This error was thrown as a convenience so that you can use this stack
      // to find the callsite that caused this warning to fire.
      var argIndex = 0;
      var message = 'Warning: ' + format.replace(/%s/g, function () {
        return args[argIndex++];
      });
      throw new Error(message);
    } catch (x) {}
  };
}

var warningWithoutStack$1 = warningWithoutStack;

var didWarnStateUpdateForUnmountedComponent = {};

function warnNoop(publicInstance, callerName) {
  {
    var _constructor = publicInstance.constructor;
    var componentName = _constructor && (_constructor.displayName || _constructor.name) || 'ReactClass';
    var warningKey = componentName + '.' + callerName;
    if (didWarnStateUpdateForUnmountedComponent[warningKey]) {
      return;
    }
    warningWithoutStack$1(false, "Can't call %s on a component that is not yet mounted. " + 'This is a no-op, but it might indicate a bug in your application. ' + 'Instead, assign to `this.state` directly or define a `state = {};` ' + 'class property with the desired state in the %s component.', callerName, componentName);
    didWarnStateUpdateForUnmountedComponent[warningKey] = true;
  }
}

/**
 * This is the abstract API for an update queue.
 */
var ReactNoopUpdateQueue = {
  /**
   * Checks whether or not this composite component is mounted.
   * @param {ReactClass} publicInstance The instance we want to test.
   * @return {boolean} True if mounted, false otherwise.
   * @protected
   * @final
   */
  isMounted: function (publicInstance) {
    return false;
  },

  /**
   * Forces an update. This should only be invoked when it is known with
   * certainty that we are **not** in a DOM transaction.
   *
   * You may want to call this when you know that some deeper aspect of the
   * component's state has changed but `setState` was not called.
   *
   * This will not invoke `shouldComponentUpdate`, but it will invoke
   * `componentWillUpdate` and `componentDidUpdate`.
   *
   * @param {ReactClass} publicInstance The instance that should rerender.
   * @param {?function} callback Called after component is updated.
   * @param {?string} callerName name of the calling function in the public API.
   * @internal
   */
  enqueueForceUpdate: function (publicInstance, callback, callerName) {
    warnNoop(publicInstance, 'forceUpdate');
  },

  /**
   * Replaces all of the state. Always use this or `setState` to mutate state.
   * You should treat `this.state` as immutable.
   *
   * There is no guarantee that `this.state` will be immediately updated, so
   * accessing `this.state` after calling this method may return the old value.
   *
   * @param {ReactClass} publicInstance The instance that should rerender.
   * @param {object} completeState Next state.
   * @param {?function} callback Called after component is updated.
   * @param {?string} callerName name of the calling function in the public API.
   * @internal
   */
  enqueueReplaceState: function (publicInstance, completeState, callback, callerName) {
    warnNoop(publicInstance, 'replaceState');
  },

  /**
   * Sets a subset of the state. This only exists because _pendingState is
   * internal. This provides a merging strategy that is not available to deep
   * properties which is confusing. TODO: Expose pendingState or don't use it
   * during the merge.
   *
   * @param {ReactClass} publicInstance The instance that should rerender.
   * @param {object} partialState Next partial state to be merged with state.
   * @param {?function} callback Called after component is updated.
   * @param {?string} Name of the calling function in the public API.
   * @internal
   */
  enqueueSetState: function (publicInstance, partialState, callback, callerName) {
    warnNoop(publicInstance, 'setState');
  }
};

var emptyObject = {};
{
  Object.freeze(emptyObject);
}

/**
 * Base class helpers for the updating state of a component.
 */
function Component(props, context, updater) {
  this.props = props;
  this.context = context;
  // If a component has string refs, we will assign a different object later.
  this.refs = emptyObject;
  // We initialize the default updater but the real one gets injected by the
  // renderer.
  this.updater = updater || ReactNoopUpdateQueue;
}

Component.prototype.isReactComponent = {};

/**
 * Sets a subset of the state. Always use this to mutate
 * state. You should treat `this.state` as immutable.
 *
 * There is no guarantee that `this.state` will be immediately updated, so
 * accessing `this.state` after calling this method may return the old value.
 *
 * There is no guarantee that calls to `setState` will run synchronously,
 * as they may eventually be batched together.  You can provide an optional
 * callback that will be executed when the call to setState is actually
 * completed.
 *
 * When a function is provided to setState, it will be called at some point in
 * the future (not synchronously). It will be called with the up to date
 * component arguments (state, props, context). These values can be different
 * from this.* because your function may be called after receiveProps but before
 * shouldComponentUpdate, and this new state, props, and context will not yet be
 * assigned to this.
 *
 * @param {object|function} partialState Next partial state or function to
 *        produce next partial state to be merged with current state.
 * @param {?function} callback Called after state is updated.
 * @final
 * @protected
 */
Component.prototype.setState = function (partialState, callback) {
  !(typeof partialState === 'object' || typeof partialState === 'function' || partialState == null) ? invariant(false, 'setState(...): takes an object of state variables to update or a function which returns an object of state variables.') : void 0;
  this.updater.enqueueSetState(this, partialState, callback, 'setState');
};

/**
 * Forces an update. This should only be invoked when it is known with
 * certainty that we are **not** in a DOM transaction.
 *
 * You may want to call this when you know that some deeper aspect of the
 * component's state has changed but `setState` was not called.
 *
 * This will not invoke `shouldComponentUpdate`, but it will invoke
 * `componentWillUpdate` and `componentDidUpdate`.
 *
 * @param {?function} callback Called after update is complete.
 * @final
 * @protected
 */
Component.prototype.forceUpdate = function (callback) {
  this.updater.enqueueForceUpdate(this, callback, 'forceUpdate');
};

/**
 * Deprecated APIs. These APIs used to exist on classic React classes but since
 * we would like to deprecate them, we're not going to move them over to this
 * modern base class. Instead, we define a getter that warns if it's accessed.
 */
{
  var deprecatedAPIs = {
    isMounted: ['isMounted', 'Instead, make sure to clean up subscriptions and pending requests in ' + 'componentWillUnmount to prevent memory leaks.'],
    replaceState: ['replaceState', 'Refactor your code to use setState instead (see ' + 'https://github.com/facebook/react/issues/3236).']
  };
  var defineDeprecationWarning = function (methodName, info) {
    Object.defineProperty(Component.prototype, methodName, {
      get: function () {
        lowPriorityWarning$1(false, '%s(...) is deprecated in plain JavaScript React classes. %s', info[0], info[1]);
        return undefined;
      }
    });
  };
  for (var fnName in deprecatedAPIs) {
    if (deprecatedAPIs.hasOwnProperty(fnName)) {
      defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
    }
  }
}

function ComponentDummy() {}
ComponentDummy.prototype = Component.prototype;

/**
 * Convenience component with default shallow equality check for sCU.
 */
function PureComponent(props, context, updater) {
  this.props = props;
  this.context = context;
  // If a component has string refs, we will assign a different object later.
  this.refs = emptyObject;
  this.updater = updater || ReactNoopUpdateQueue;
}

var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
pureComponentPrototype.constructor = PureComponent;
// Avoid an extra prototype jump for these methods.
_assign(pureComponentPrototype, Component.prototype);
pureComponentPrototype.isPureReactComponent = true;

// an immutable object with a single mutable value
function createRef() {
  var refObject = {
    current: null
  };
  {
    Object.seal(refObject);
  }
  return refObject;
}

/**
 * Keeps track of the current dispatcher.
 */
var ReactCurrentDispatcher = {
  /**
   * @internal
   * @type {ReactComponent}
   */
  current: null
};

/**
 * Keeps track of the current owner.
 *
 * The current owner is the component who should own any components that are
 * currently being constructed.
 */
var ReactCurrentOwner = {
  /**
   * @internal
   * @type {ReactComponent}
   */
  current: null
};

var BEFORE_SLASH_RE = /^(.*)[\\\/]/;

var describeComponentFrame = function (name, source, ownerName) {
  var sourceInfo = '';
  if (source) {
    var path = source.fileName;
    var fileName = path.replace(BEFORE_SLASH_RE, '');
    {
      // In DEV, include code for a common special case:
      // prefer "folder/index.js" instead of just "index.js".
      if (/^index\./.test(fileName)) {
        var match = path.match(BEFORE_SLASH_RE);
        if (match) {
          var pathBeforeSlash = match[1];
          if (pathBeforeSlash) {
            var folderName = pathBeforeSlash.replace(BEFORE_SLASH_RE, '');
            fileName = folderName + '/' + fileName;
          }
        }
      }
    }
    sourceInfo = ' (at ' + fileName + ':' + source.lineNumber + ')';
  } else if (ownerName) {
    sourceInfo = ' (created by ' + ownerName + ')';
  }
  return '\n    in ' + (name || 'Unknown') + sourceInfo;
};

var Resolved = 1;


function refineResolvedLazyComponent(lazyComponent) {
  return lazyComponent._status === Resolved ? lazyComponent._result : null;
}

function getWrappedName(outerType, innerType, wrapperName) {
  var functionName = innerType.displayName || innerType.name || '';
  return outerType.displayName || (functionName !== '' ? wrapperName + '(' + functionName + ')' : wrapperName);
}

function getComponentName(type) {
  if (type == null) {
    // Host root, text node or just invalid type.
    return null;
  }
  {
    if (typeof type.tag === 'number') {
      warningWithoutStack$1(false, 'Received an unexpected object in getComponentName(). ' + 'This is likely a bug in React. Please file an issue.');
    }
  }
  if (typeof type === 'function') {
    return type.displayName || type.name || null;
  }
  if (typeof type === 'string') {
    return type;
  }
  switch (type) {
    case REACT_CONCURRENT_MODE_TYPE:
      return 'ConcurrentMode';
    case REACT_FRAGMENT_TYPE:
      return 'Fragment';
    case REACT_PORTAL_TYPE:
      return 'Portal';
    case REACT_PROFILER_TYPE:
      return 'Profiler';
    case REACT_STRICT_MODE_TYPE:
      return 'StrictMode';
    case REACT_SUSPENSE_TYPE:
      return 'Suspense';
  }
  if (typeof type === 'object') {
    switch (type.$$typeof) {
      case REACT_CONTEXT_TYPE:
        return 'Context.Consumer';
      case REACT_PROVIDER_TYPE:
        return 'Context.Provider';
      case REACT_FORWARD_REF_TYPE:
        return getWrappedName(type, type.render, 'ForwardRef');
      case REACT_MEMO_TYPE:
        return getComponentName(type.type);
      case REACT_LAZY_TYPE:
        {
          var thenable = type;
          var resolvedThenable = refineResolvedLazyComponent(thenable);
          if (resolvedThenable) {
            return getComponentName(resolvedThenable);
          }
        }
    }
  }
  return null;
}

var ReactDebugCurrentFrame = {};

var currentlyValidatingElement = null;

function setCurrentlyValidatingElement(element) {
  {
    currentlyValidatingElement = element;
  }
}

{
  // Stack implementation injected by the current renderer.
  ReactDebugCurrentFrame.getCurrentStack = null;

  ReactDebugCurrentFrame.getStackAddendum = function () {
    var stack = '';

    // Add an extra top frame while an element is being validated
    if (currentlyValidatingElement) {
      var name = getComponentName(currentlyValidatingElement.type);
      var owner = currentlyValidatingElement._owner;
      stack += describeComponentFrame(name, currentlyValidatingElement._source, owner && getComponentName(owner.type));
    }

    // Delegate to the injected renderer-specific implementation
    var impl = ReactDebugCurrentFrame.getCurrentStack;
    if (impl) {
      stack += impl() || '';
    }

    return stack;
  };
}

var ReactSharedInternals = {
  ReactCurrentDispatcher: ReactCurrentDispatcher,
  ReactCurrentOwner: ReactCurrentOwner,
  // Used by renderers to avoid bundling object-assign twice in UMD bundles:
  assign: _assign
};

{
  _assign(ReactSharedInternals, {
    // These should not be included in production.
    ReactDebugCurrentFrame: ReactDebugCurrentFrame,
    // Shim for React DOM 16.0.0 which still destructured (but not used) this.
    // TODO: remove in React 17.0.
    ReactComponentTreeHook: {}
  });
}

/**
 * Similar to invariant but only logs a warning if the condition is not met.
 * This can be used to log issues in development environments in critical
 * paths. Removing the logging code for production environments will keep the
 * same logic and follow the same code paths.
 */

var warning = warningWithoutStack$1;

{
  warning = function (condition, format) {
    if (condition) {
      return;
    }
    var ReactDebugCurrentFrame = ReactSharedInternals.ReactDebugCurrentFrame;
    var stack = ReactDebugCurrentFrame.getStackAddendum();
    // eslint-disable-next-line react-internal/warning-and-invariant-args

    for (var _len = arguments.length, args = Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) {
      args[_key - 2] = arguments[_key];
    }

    warningWithoutStack$1.apply(undefined, [false, format + '%s'].concat(args, [stack]));
  };
}

var warning$1 = warning;

var hasOwnProperty = Object.prototype.hasOwnProperty;

var RESERVED_PROPS = {
  key: true,
  ref: true,
  __self: true,
  __source: true
};

var specialPropKeyWarningShown = void 0;
var specialPropRefWarningShown = void 0;

function hasValidRef(config) {
  {
    if (hasOwnProperty.call(config, 'ref')) {
      var getter = Object.getOwnPropertyDescriptor(config, 'ref').get;
      if (getter && getter.isReactWarning) {
        return false;
      }
    }
  }
  return config.ref !== undefined;
}

function hasValidKey(config) {
  {
    if (hasOwnProperty.call(config, 'key')) {
      var getter = Object.getOwnPropertyDescriptor(config, 'key').get;
      if (getter && getter.isReactWarning) {
        return false;
      }
    }
  }
  return config.key !== undefined;
}

function defineKeyPropWarningGetter(props, displayName) {
  var warnAboutAccessingKey = function () {
    if (!specialPropKeyWarningShown) {
      specialPropKeyWarningShown = true;
      warningWithoutStack$1(false, '%s: `key` is not a prop. Trying to access it will result ' + 'in `undefined` being returned. If you need to access the same ' + 'value within the child component, you should pass it as a different ' + 'prop. (https://fb.me/react-special-props)', displayName);
    }
  };
  warnAboutAccessingKey.isReactWarning = true;
  Object.defineProperty(props, 'key', {
    get: warnAboutAccessingKey,
    configurable: true
  });
}

function defineRefPropWarningGetter(props, displayName) {
  var warnAboutAccessingRef = function () {
    if (!specialPropRefWarningShown) {
      specialPropRefWarningShown = true;
      warningWithoutStack$1(false, '%s: `ref` is not a prop. Trying to access it will result ' + 'in `undefined` being returned. If you need to access the same ' + 'value within the child component, you should pass it as a different ' + 'prop. (https://fb.me/react-special-props)', displayName);
    }
  };
  warnAboutAccessingRef.isReactWarning = true;
  Object.defineProperty(props, 'ref', {
    get: warnAboutAccessingRef,
    configurable: true
  });
}

/**
 * Factory method to create a new React element. This no longer adheres to
 * the class pattern, so do not use new to call it. Also, no instanceof check
 * will work. Instead test $$typeof field against Symbol.for('react.element') to check
 * if something is a React Element.
 *
 * @param {*} type
 * @param {*} key
 * @param {string|object} ref
 * @param {*} self A *temporary* helper to detect places where `this` is
 * different from the `owner` when React.createElement is called, so that we
 * can warn. We want to get rid of owner and replace string `ref`s with arrow
 * functions, and as long as `this` and owner are the same, there will be no
 * change in behavior.
 * @param {*} source An annotation object (added by a transpiler or otherwise)
 * indicating filename, line number, and/or other information.
 * @param {*} owner
 * @param {*} props
 * @internal
 */
var ReactElement = function (type, key, ref, self, source, owner, props) {
  var element = {
    // This tag allows us to uniquely identify this as a React Element
    $$typeof: REACT_ELEMENT_TYPE,

    // Built-in properties that belong on the element
    type: type,
    key: key,
    ref: ref,
    props: props,

    // Record the component responsible for creating this element.
    _owner: owner
  };

  {
    // The validation flag is currently mutative. We put it on
    // an external backing store so that we can freeze the whole object.
    // This can be replaced with a WeakMap once they are implemented in
    // commonly used development environments.
    element._store = {};

    // To make comparing ReactElements easier for testing purposes, we make
    // the validation flag non-enumerable (where possible, which should
    // include every environment we run tests in), so the test framework
    // ignores it.
    Object.defineProperty(element._store, 'validated', {
      configurable: false,
      enumerable: false,
      writable: true,
      value: false
    });
    // self and source are DEV only properties.
    Object.defineProperty(element, '_self', {
      configurable: false,
      enumerable: false,
      writable: false,
      value: self
    });
    // Two elements created in two different places should be considered
    // equal for testing purposes and therefore we hide it from enumeration.
    Object.defineProperty(element, '_source', {
      configurable: false,
      enumerable: false,
      writable: false,
      value: source
    });
    if (Object.freeze) {
      Object.freeze(element.props);
      Object.freeze(element);
    }
  }

  return element;
};

/**
 * Create and return a new ReactElement of the given type.
 * See https://reactjs.org/docs/react-api.html#createelement
 */
function createElement(type, config, children) {
  var propName = void 0;

  // Reserved names are extracted
  var props = {};

  var key = null;
  var ref = null;
  var self = null;
  var source = null;

  if (config != null) {
    if (hasValidRef(config)) {
      ref = config.ref;
    }
    if (hasValidKey(config)) {
      key = '' + config.key;
    }

    self = config.__self === undefined ? null : config.__self;
    source = config.__source === undefined ? null : config.__source;
    // Remaining properties are added to a new props object
    for (propName in config) {
      if (hasOwnProperty.call(config, propName) && !RESERVED_PROPS.hasOwnProperty(propName)) {
        props[propName] = config[propName];
      }
    }
  }

  // Children can be more than one argument, and those are transferred onto
  // the newly allocated props object.
  var childrenLength = arguments.length - 2;
  if (childrenLength === 1) {
    props.children = children;
  } else if (childrenLength > 1) {
    var childArray = Array(childrenLength);
    for (var i = 0; i < childrenLength; i++) {
      childArray[i] = arguments[i + 2];
    }
    {
      if (Object.freeze) {
        Object.freeze(childArray);
      }
    }
    props.children = childArray;
  }

  // Resolve default props
  if (type && type.defaultProps) {
    var defaultProps = type.defaultProps;
    for (propName in defaultProps) {
      if (props[propName] === undefined) {
        props[propName] = defaultProps[propName];
      }
    }
  }
  {
    if (key || ref) {
      var displayName = typeof type === 'function' ? type.displayName || type.name || 'Unknown' : type;
      if (key) {
        defineKeyPropWarningGetter(props, displayName);
      }
      if (ref) {
        defineRefPropWarningGetter(props, displayName);
      }
    }
  }
  return ReactElement(type, key, ref, self, source, ReactCurrentOwner.current, props);
}

/**
 * Return a function that produces ReactElements of a given type.
 * See https://reactjs.org/docs/react-api.html#createfactory
 */


function cloneAndReplaceKey(oldElement, newKey) {
  var newElement = ReactElement(oldElement.type, newKey, oldElement.ref, oldElement._self, oldElement._source, oldElement._owner, oldElement.props);

  return newElement;
}

/**
 * Clone and return a new ReactElement using element as the starting point.
 * See https://reactjs.org/docs/react-api.html#cloneelement
 */
function cloneElement(element, config, children) {
  !!(element === null || element === undefined) ? invariant(false, 'React.cloneElement(...): The argument must be a React element, but you passed %s.', element) : void 0;

  var propName = void 0;

  // Original props are copied
  var props = _assign({}, element.props);

  // Reserved names are extracted
  var key = element.key;
  var ref = element.ref;
  // Self is preserved since the owner is preserved.
  var self = element._self;
  // Source is preserved since cloneElement is unlikely to be targeted by a
  // transpiler, and the original source is probably a better indicator of the
  // true owner.
  var source = element._source;

  // Owner will be preserved, unless ref is overridden
  var owner = element._owner;

  if (config != null) {
    if (hasValidRef(config)) {
      // Silently steal the ref from the parent.
      ref = config.ref;
      owner = ReactCurrentOwner.current;
    }
    if (hasValidKey(config)) {
      key = '' + config.key;
    }

    // Remaining properties override existing props
    var defaultProps = void 0;
    if (element.type && element.type.defaultProps) {
      defaultProps = element.type.defaultProps;
    }
    for (propName in config) {
      if (hasOwnProperty.call(config, propName) && !RESERVED_PROPS.hasOwnProperty(propName)) {
        if (config[propName] === undefined && defaultProps !== undefined) {
          // Resolve default props
          props[propName] = defaultProps[propName];
        } else {
          props[propName] = config[propName];
        }
      }
    }
  }

  // Children can be more than one argument, and those are transferred onto
  // the newly allocated props object.
  var childrenLength = arguments.length - 2;
  if (childrenLength === 1) {
    props.children = children;
  } else if (childrenLength > 1) {
    var childArray = Array(childrenLength);
    for (var i = 0; i < childrenLength; i++) {
      childArray[i] = arguments[i + 2];
    }
    props.children = childArray;
  }

  return ReactElement(element.type, key, ref, self, source, owner, props);
}

/**
 * Verifies the object is a ReactElement.
 * See https://reactjs.org/docs/react-api.html#isvalidelement
 * @param {?object} object
 * @return {boolean} True if `object` is a ReactElement.
 * @final
 */
function isValidElement(object) {
  return typeof object === 'object' && object !== null && object.$$typeof === REACT_ELEMENT_TYPE;
}

var SEPARATOR = '.';
var SUBSEPARATOR = ':';

/**
 * Escape and wrap key so it is safe to use as a reactid
 *
 * @param {string} key to be escaped.
 * @return {string} the escaped key.
 */
function escape(key) {
  var escapeRegex = /[=:]/g;
  var escaperLookup = {
    '=': '=0',
    ':': '=2'
  };
  var escapedString = ('' + key).replace(escapeRegex, function (match) {
    return escaperLookup[match];
  });

  return '$' + escapedString;
}

/**
 * TODO: Test that a single child and an array with one item have the same key
 * pattern.
 */

var didWarnAboutMaps = false;

var userProvidedKeyEscapeRegex = /\/+/g;
function escapeUserProvidedKey(text) {
  return ('' + text).replace(userProvidedKeyEscapeRegex, '$&/');
}

var POOL_SIZE = 10;
var traverseContextPool = [];
function getPooledTraverseContext(mapResult, keyPrefix, mapFunction, mapContext) {
  if (traverseContextPool.length) {
    var traverseContext = traverseContextPool.pop();
    traverseContext.result = mapResult;
    traverseContext.keyPrefix = keyPrefix;
    traverseContext.func = mapFunction;
    traverseContext.context = mapContext;
    traverseContext.count = 0;
    return traverseContext;
  } else {
    return {
      result: mapResult,
      keyPrefix: keyPrefix,
      func: mapFunction,
      context: mapContext,
      count: 0
    };
  }
}

function releaseTraverseContext(traverseContext) {
  traverseContext.result = null;
  traverseContext.keyPrefix = null;
  traverseContext.func = null;
  traverseContext.context = null;
  traverseContext.count = 0;
  if (traverseContextPool.length < POOL_SIZE) {
    traverseContextPool.push(traverseContext);
  }
}

/**
 * @param {?*} children Children tree container.
 * @param {!string} nameSoFar Name of the key path so far.
 * @param {!function} callback Callback to invoke with each child found.
 * @param {?*} traverseContext Used to pass information throughout the traversal
 * process.
 * @return {!number} The number of children in this subtree.
 */
function traverseAllChildrenImpl(children, nameSoFar, callback, traverseContext) {
  var type = typeof children;

  if (type === 'undefined' || type === 'boolean') {
    // All of the above are perceived as null.
    children = null;
  }

  var invokeCallback = false;

  if (children === null) {
    invokeCallback = true;
  } else {
    switch (type) {
      case 'string':
      case 'number':
        invokeCallback = true;
        break;
      case 'object':
        switch (children.$$typeof) {
          case REACT_ELEMENT_TYPE:
          case REACT_PORTAL_TYPE:
            invokeCallback = true;
        }
    }
  }

  if (invokeCallback) {
    callback(traverseContext, children,
    // If it's the only child, treat the name as if it was wrapped in an array
    // so that it's consistent if the number of children grows.
    nameSoFar === '' ? SEPARATOR + getComponentKey(children, 0) : nameSoFar);
    return 1;
  }

  var child = void 0;
  var nextName = void 0;
  var subtreeCount = 0; // Count of children found in the current subtree.
  var nextNamePrefix = nameSoFar === '' ? SEPARATOR : nameSoFar + SUBSEPARATOR;

  if (Array.isArray(children)) {
    for (var i = 0; i < children.length; i++) {
      child = children[i];
      nextName = nextNamePrefix + getComponentKey(child, i);
      subtreeCount += traverseAllChildrenImpl(child, nextName, callback, traverseContext);
    }
  } else {
    var iteratorFn = getIteratorFn(children);
    if (typeof iteratorFn === 'function') {
      {
        // Warn about using Maps as children
        if (iteratorFn === children.entries) {
          !didWarnAboutMaps ? warning$1(false, 'Using Maps as children is unsupported and will likely yield ' + 'unexpected results. Convert it to a sequence/iterable of keyed ' + 'ReactElements instead.') : void 0;
          didWarnAboutMaps = true;
        }
      }

      var iterator = iteratorFn.call(children);
      var step = void 0;
      var ii = 0;
      while (!(step = iterator.next()).done) {
        child = step.value;
        nextName = nextNamePrefix + getComponentKey(child, ii++);
        subtreeCount += traverseAllChildrenImpl(child, nextName, callback, traverseContext);
      }
    } else if (type === 'object') {
      var addendum = '';
      {
        addendum = ' If you meant to render a collection of children, use an array ' + 'instead.' + ReactDebugCurrentFrame.getStackAddendum();
      }
      var childrenString = '' + children;
      invariant(false, 'Objects are not valid as a React child (found: %s).%s', childrenString === '[object Object]' ? 'object with keys {' + Object.keys(children).join(', ') + '}' : childrenString, addendum);
    }
  }

  return subtreeCount;
}

/**
 * Traverses children that are typically specified as `props.children`, but
 * might also be specified through attributes:
 *
 * - `traverseAllChildren(this.props.children, ...)`
 * - `traverseAllChildren(this.props.leftPanelChildren, ...)`
 *
 * The `traverseContext` is an optional argument that is passed through the
 * entire traversal. It can be used to store accumulations or anything else that
 * the callback might find relevant.
 *
 * @param {?*} children Children tree object.
 * @param {!function} callback To invoke upon traversing each child.
 * @param {?*} traverseContext Context for traversal.
 * @return {!number} The number of children in this subtree.
 */
function traverseAllChildren(children, callback, traverseContext) {
  if (children == null) {
    return 0;
  }

  return traverseAllChildrenImpl(children, '', callback, traverseContext);
}

/**
 * Generate a key string that identifies a component within a set.
 *
 * @param {*} component A component that could contain a manual key.
 * @param {number} index Index that is used if a manual key is not provided.
 * @return {string}
 */
function getComponentKey(component, index) {
  // Do some typechecking here since we call this blindly. We want to ensure
  // that we don't block potential future ES APIs.
  if (typeof component === 'object' && component !== null && component.key != null) {
    // Explicit key
    return escape(component.key);
  }
  // Implicit key determined by the index in the set
  return index.toString(36);
}

function forEachSingleChild(bookKeeping, child, name) {
  var func = bookKeeping.func,
      context = bookKeeping.context;

  func.call(context, child, bookKeeping.count++);
}

/**
 * Iterates through children that are typically specified as `props.children`.
 *
 * See https://reactjs.org/docs/react-api.html#reactchildrenforeach
 *
 * The provided forEachFunc(child, index) will be called for each
 * leaf child.
 *
 * @param {?*} children Children tree container.
 * @param {function(*, int)} forEachFunc
 * @param {*} forEachContext Context for forEachContext.
 */
function forEachChildren(children, forEachFunc, forEachContext) {
  if (children == null) {
    return children;
  }
  var traverseContext = getPooledTraverseContext(null, null, forEachFunc, forEachContext);
  traverseAllChildren(children, forEachSingleChild, traverseContext);
  releaseTraverseContext(traverseContext);
}

function mapSingleChildIntoContext(bookKeeping, child, childKey) {
  var result = bookKeeping.result,
      keyPrefix = bookKeeping.keyPrefix,
      func = bookKeeping.func,
      context = bookKeeping.context;


  var mappedChild = func.call(context, child, bookKeeping.count++);
  if (Array.isArray(mappedChild)) {
    mapIntoWithKeyPrefixInternal(mappedChild, result, childKey, function (c) {
      return c;
    });
  } else if (mappedChild != null) {
    if (isValidElement(mappedChild)) {
      mappedChild = cloneAndReplaceKey(mappedChild,
      // Keep both the (mapped) and old keys if they differ, just as
      // traverseAllChildren used to do for objects as children
      keyPrefix + (mappedChild.key && (!child || child.key !== mappedChild.key) ? escapeUserProvidedKey(mappedChild.key) + '/' : '') + childKey);
    }
    result.push(mappedChild);
  }
}

function mapIntoWithKeyPrefixInternal(children, array, prefix, func, context) {
  var escapedPrefix = '';
  if (prefix != null) {
    escapedPrefix = escapeUserProvidedKey(prefix) + '/';
  }
  var traverseContext = getPooledTraverseContext(array, escapedPrefix, func, context);
  traverseAllChildren(children, mapSingleChildIntoContext, traverseContext);
  releaseTraverseContext(traverseContext);
}

/**
 * Maps children that are typically specified as `props.children`.
 *
 * See https://reactjs.org/docs/react-api.html#reactchildrenmap
 *
 * The provided mapFunction(child, key, index) will be called for each
 * leaf child.
 *
 * @param {?*} children Children tree container.
 * @param {function(*, int)} func The map function.
 * @param {*} context Context for mapFunction.
 * @return {object} Object containing the ordered map of results.
 */
function mapChildren(children, func, context) {
  if (children == null) {
    return children;
  }
  var result = [];
  mapIntoWithKeyPrefixInternal(children, result, null, func, context);
  return result;
}

/**
 * Count the number of children that are typically specified as
 * `props.children`.
 *
 * See https://reactjs.org/docs/react-api.html#reactchildrencount
 *
 * @param {?*} children Children tree container.
 * @return {number} The number of children.
 */
function countChildren(children) {
  return traverseAllChildren(children, function () {
    return null;
  }, null);
}

/**
 * Flatten a children object (typically specified as `props.children`) and
 * return an array with appropriately re-keyed children.
 *
 * See https://reactjs.org/docs/react-api.html#reactchildrentoarray
 */
function toArray(children) {
  var result = [];
  mapIntoWithKeyPrefixInternal(children, result, null, function (child) {
    return child;
  });
  return result;
}

/**
 * Returns the first child in a collection of children and verifies that there
 * is only one child in the collection.
 *
 * See https://reactjs.org/docs/react-api.html#reactchildrenonly
 *
 * The current implementation of this function assumes that a single child gets
 * passed without a wrapper, but the purpose of this helper function is to
 * abstract away the particular structure of children.
 *
 * @param {?object} children Child collection structure.
 * @return {ReactElement} The first and only `ReactElement` contained in the
 * structure.
 */
function onlyChild(children) {
  !isValidElement(children) ? invariant(false, 'React.Children.only expected to receive a single React element child.') : void 0;
  return children;
}

function createContext(defaultValue, calculateChangedBits) {
  if (calculateChangedBits === undefined) {
    calculateChangedBits = null;
  } else {
    {
      !(calculateChangedBits === null || typeof calculateChangedBits === 'function') ? warningWithoutStack$1(false, 'createContext: Expected the optional second argument to be a ' + 'function. Instead received: %s', calculateChangedBits) : void 0;
    }
  }

  var context = {
    $$typeof: REACT_CONTEXT_TYPE,
    _calculateChangedBits: calculateChangedBits,
    // As a workaround to support multiple concurrent renderers, we categorize
    // some renderers as primary and others as secondary. We only expect
    // there to be two concurrent renderers at most: React Native (primary) and
    // Fabric (secondary); React DOM (primary) and React ART (secondary).
    // Secondary renderers store their context values on separate fields.
    _currentValue: defaultValue,
    _currentValue2: defaultValue,
    // Used to track how many concurrent renderers this context currently
    // supports within in a single renderer. Such as parallel server rendering.
    _threadCount: 0,
    // These are circular
    Provider: null,
    Consumer: null
  };

  context.Provider = {
    $$typeof: REACT_PROVIDER_TYPE,
    _context: context
  };

  var hasWarnedAboutUsingNestedContextConsumers = false;
  var hasWarnedAboutUsingConsumerProvider = false;

  {
    // A separate object, but proxies back to the original context object for
    // backwards compatibility. It has a different $$typeof, so we can properly
    // warn for the incorrect usage of Context as a Consumer.
    var Consumer = {
      $$typeof: REACT_CONTEXT_TYPE,
      _context: context,
      _calculateChangedBits: context._calculateChangedBits
    };
    // $FlowFixMe: Flow complains about not setting a value, which is intentional here
    Object.defineProperties(Consumer, {
      Provider: {
        get: function () {
          if (!hasWarnedAboutUsingConsumerProvider) {
            hasWarnedAboutUsingConsumerProvider = true;
            warning$1(false, 'Rendering <Context.Consumer.Provider> is not supported and will be removed in ' + 'a future major release. Did you mean to render <Context.Provider> instead?');
          }
          return context.Provider;
        },
        set: function (_Provider) {
          context.Provider = _Provider;
        }
      },
      _currentValue: {
        get: function () {
          return context._currentValue;
        },
        set: function (_currentValue) {
          context._currentValue = _currentValue;
        }
      },
      _currentValue2: {
        get: function () {
          return context._currentValue2;
        },
        set: function (_currentValue2) {
          context._currentValue2 = _currentValue2;
        }
      },
      _threadCount: {
        get: function () {
          return context._threadCount;
        },
        set: function (_threadCount) {
          context._threadCount = _threadCount;
        }
      },
      Consumer: {
        get: function () {
          if (!hasWarnedAboutUsingNestedContextConsumers) {
            hasWarnedAboutUsingNestedContextConsumers = true;
            warning$1(false, 'Rendering <Context.Consumer.Consumer> is not supported and will be removed in ' + 'a future major release. Did you mean to render <Context.Consumer> instead?');
          }
          return context.Consumer;
        }
      }
    });
    // $FlowFixMe: Flow complains about missing properties because it doesn't understand defineProperty
    context.Consumer = Consumer;
  }

  {
    context._currentRenderer = null;
    context._currentRenderer2 = null;
  }

  return context;
}

function lazy(ctor) {
  var lazyType = {
    $$typeof: REACT_LAZY_TYPE,
    _ctor: ctor,
    // React uses these fields to store the result.
    _status: -1,
    _result: null
  };

  {
    // In production, this would just set it on the object.
    var defaultProps = void 0;
    var propTypes = void 0;
    Object.defineProperties(lazyType, {
      defaultProps: {
        configurable: true,
        get: function () {
          return defaultProps;
        },
        set: function (newDefaultProps) {
          warning$1(false, 'React.lazy(...): It is not supported to assign `defaultProps` to ' + 'a lazy component import. Either specify them where the component ' + 'is defined, or create a wrapping component around it.');
          defaultProps = newDefaultProps;
          // Match production behavior more closely:
          Object.defineProperty(lazyType, 'defaultProps', {
            enumerable: true
          });
        }
      },
      propTypes: {
        configurable: true,
        get: function () {
          return propTypes;
        },
        set: function (newPropTypes) {
          warning$1(false, 'React.lazy(...): It is not supported to assign `propTypes` to ' + 'a lazy component import. Either specify them where the component ' + 'is defined, or create a wrapping component around it.');
          propTypes = newPropTypes;
          // Match production behavior more closely:
          Object.defineProperty(lazyType, 'propTypes', {
            enumerable: true
          });
        }
      }
    });
  }

  return lazyType;
}

function forwardRef(render) {
  {
    if (render != null && render.$$typeof === REACT_MEMO_TYPE) {
      warningWithoutStack$1(false, 'forwardRef requires a render function but received a `memo` ' + 'component. Instead of forwardRef(memo(...)), use ' + 'memo(forwardRef(...)).');
    } else if (typeof render !== 'function') {
      warningWithoutStack$1(false, 'forwardRef requires a render function but was given %s.', render === null ? 'null' : typeof render);
    } else {
      !(
      // Do not warn for 0 arguments because it could be due to usage of the 'arguments' object
      render.length === 0 || render.length === 2) ? warningWithoutStack$1(false, 'forwardRef render functions accept exactly two parameters: props and ref. %s', render.length === 1 ? 'Did you forget to use the ref parameter?' : 'Any additional parameter will be undefined.') : void 0;
    }

    if (render != null) {
      !(render.defaultProps == null && render.propTypes == null) ? warningWithoutStack$1(false, 'forwardRef render functions do not support propTypes or defaultProps. ' + 'Did you accidentally pass a React component?') : void 0;
    }
  }

  return {
    $$typeof: REACT_FORWARD_REF_TYPE,
    render: render
  };
}

function isValidElementType(type) {
  return typeof type === 'string' || typeof type === 'function' ||
  // Note: its typeof might be other than 'symbol' or 'number' if it's a polyfill.
  type === REACT_FRAGMENT_TYPE || type === REACT_CONCURRENT_MODE_TYPE || type === REACT_PROFILER_TYPE || type === REACT_STRICT_MODE_TYPE || type === REACT_SUSPENSE_TYPE || typeof type === 'object' && type !== null && (type.$$typeof === REACT_LAZY_TYPE || type.$$typeof === REACT_MEMO_TYPE || type.$$typeof === REACT_PROVIDER_TYPE || type.$$typeof === REACT_CONTEXT_TYPE || type.$$typeof === REACT_FORWARD_REF_TYPE);
}

function memo(type, compare) {
  {
    if (!isValidElementType(type)) {
      warningWithoutStack$1(false, 'memo: The first argument must be a component. Instead ' + 'received: %s', type === null ? 'null' : typeof type);
    }
  }
  return {
    $$typeof: REACT_MEMO_TYPE,
    type: type,
    compare: compare === undefined ? null : compare
  };
}

function resolveDispatcher() {
  var dispatcher = ReactCurrentDispatcher.current;
  !(dispatcher !== null) ? invariant(false, 'Hooks can only be called inside the body of a function component. (https://fb.me/react-invalid-hook-call)') : void 0;
  return dispatcher;
}

function useContext(Context, unstable_observedBits) {
  var dispatcher = resolveDispatcher();
  {
    !(unstable_observedBits === undefined) ? warning$1(false, 'useContext() second argument is reserved for future ' + 'use in React. Passing it is not supported. ' + 'You passed: %s.%s', unstable_observedBits, typeof unstable_observedBits === 'number' && Array.isArray(arguments[2]) ? '\n\nDid you call array.map(useContext)? ' + 'Calling Hooks inside a loop is not supported. ' + 'Learn more at https://fb.me/rules-of-hooks' : '') : void 0;

    // TODO: add a more generic warning for invalid values.
    if (Context._context !== undefined) {
      var realContext = Context._context;
      // Don't deduplicate because this legitimately causes bugs
      // and nobody should be using this in existing code.
      if (realContext.Consumer === Context) {
        warning$1(false, 'Calling useContext(Context.Consumer) is not supported, may cause bugs, and will be ' + 'removed in a future major release. Did you mean to call useContext(Context) instead?');
      } else if (realContext.Provider === Context) {
        warning$1(false, 'Calling useContext(Context.Provider) is not supported. ' + 'Did you mean to call useContext(Context) instead?');
      }
    }
  }
  return dispatcher.useContext(Context, unstable_observedBits);
}

function useState(initialState) {
  var dispatcher = resolveDispatcher();
  return dispatcher.useState(initialState);
}

function useReducer(reducer, initialArg, init) {
  var dispatcher = resolveDispatcher();
  return dispatcher.useReducer(reducer, initialArg, init);
}

function useRef(initialValue) {
  var dispatcher = resolveDispatcher();
  return dispatcher.useRef(initialValue);
}

function useEffect(create, inputs) {
  var dispatcher = resolveDispatcher();
  return dispatcher.useEffect(create, inputs);
}

function useLayoutEffect(create, inputs) {
  var dispatcher = resolveDispatcher();
  return dispatcher.useLayoutEffect(create, inputs);
}

function useCallback(callback, inputs) {
  var dispatcher = resolveDispatcher();
  return dispatcher.useCallback(callback, inputs);
}

function useMemo(create, inputs) {
  var dispatcher = resolveDispatcher();
  return dispatcher.useMemo(create, inputs);
}

function useImperativeHandle(ref, create, inputs) {
  var dispatcher = resolveDispatcher();
  return dispatcher.useImperativeHandle(ref, create, inputs);
}

function useDebugValue(value, formatterFn) {
  {
    var dispatcher = resolveDispatcher();
    return dispatcher.useDebugValue(value, formatterFn);
  }
}

/**
 * ReactElementValidator provides a wrapper around a element factory
 * which validates the props passed to the element. This is intended to be
 * used only in DEV and could be replaced by a static type checker for languages
 * that support it.
 */

var propTypesMisspellWarningShown = void 0;

{
  propTypesMisspellWarningShown = false;
}

function getDeclarationErrorAddendum() {
  if (ReactCurrentOwner.current) {
    var name = getComponentName(ReactCurrentOwner.current.type);
    if (name) {
      return '\n\nCheck the render method of `' + name + '`.';
    }
  }
  return '';
}

function getSourceInfoErrorAddendum(elementProps) {
  if (elementProps !== null && elementProps !== undefined && elementProps.__source !== undefined) {
    var source = elementProps.__source;
    var fileName = source.fileName.replace(/^.*[\\\/]/, '');
    var lineNumber = source.lineNumber;
    return '\n\nCheck your code at ' + fileName + ':' + lineNumber + '.';
  }
  return '';
}

/**
 * Warn if there's no key explicitly set on dynamic arrays of children or
 * object keys are not valid. This allows us to keep track of children between
 * updates.
 */
var ownerHasKeyUseWarning = {};

function getCurrentComponentErrorInfo(parentType) {
  var info = getDeclarationErrorAddendum();

  if (!info) {
    var parentName = typeof parentType === 'string' ? parentType : parentType.displayName || parentType.name;
    if (parentName) {
      info = '\n\nCheck the top-level render call using <' + parentName + '>.';
    }
  }
  return info;
}

/**
 * Warn if the element doesn't have an explicit key assigned to it.
 * This element is in an array. The array could grow and shrink or be
 * reordered. All children that haven't already been validated are required to
 * have a "key" property assigned to it. Error statuses are cached so a warning
 * will only be shown once.
 *
 * @internal
 * @param {ReactElement} element Element that requires a key.
 * @param {*} parentType element's parent's type.
 */
function validateExplicitKey(element, parentType) {
  if (!element._store || element._store.validated || element.key != null) {
    return;
  }
  element._store.validated = true;

  var currentComponentErrorInfo = getCurrentComponentErrorInfo(parentType);
  if (ownerHasKeyUseWarning[currentComponentErrorInfo]) {
    return;
  }
  ownerHasKeyUseWarning[currentComponentErrorInfo] = true;

  // Usually the current owner is the offender, but if it accepts children as a
  // property, it may be the creator of the child that's responsible for
  // assigning it a key.
  var childOwner = '';
  if (element && element._owner && element._owner !== ReactCurrentOwner.current) {
    // Give the component that originally created this child.
    childOwner = ' It was passed a child from ' + getComponentName(element._owner.type) + '.';
  }

  setCurrentlyValidatingElement(element);
  {
    warning$1(false, 'Each child in a list should have a unique "key" prop.' + '%s%s See https://fb.me/react-warning-keys for more information.', currentComponentErrorInfo, childOwner);
  }
  setCurrentlyValidatingElement(null);
}

/**
 * Ensure that every element either is passed in a static location, in an
 * array with an explicit keys property defined, or in an object literal
 * with valid key property.
 *
 * @internal
 * @param {ReactNode} node Statically passed child of any type.
 * @param {*} parentType node's parent's type.
 */
function validateChildKeys(node, parentType) {
  if (typeof node !== 'object') {
    return;
  }
  if (Array.isArray(node)) {
    for (var i = 0; i < node.length; i++) {
      var child = node[i];
      if (isValidElement(child)) {
        validateExplicitKey(child, parentType);
      }
    }
  } else if (isValidElement(node)) {
    // This element was passed in a valid location.
    if (node._store) {
      node._store.validated = true;
    }
  } else if (node) {
    var iteratorFn = getIteratorFn(node);
    if (typeof iteratorFn === 'function') {
      // Entry iterators used to provide implicit keys,
      // but now we print a separate warning for them later.
      if (iteratorFn !== node.entries) {
        var iterator = iteratorFn.call(node);
        var step = void 0;
        while (!(step = iterator.next()).done) {
          if (isValidElement(step.value)) {
            validateExplicitKey(step.value, parentType);
          }
        }
      }
    }
  }
}

/**
 * Given an element, validate that its props follow the propTypes definition,
 * provided by the type.
 *
 * @param {ReactElement} element
 */
function validatePropTypes(element) {
  var type = element.type;
  if (type === null || type === undefined || typeof type === 'string') {
    return;
  }
  var name = getComponentName(type);
  var propTypes = void 0;
  if (typeof type === 'function') {
    propTypes = type.propTypes;
  } else if (typeof type === 'object' && (type.$$typeof === REACT_FORWARD_REF_TYPE ||
  // Note: Memo only checks outer props here.
  // Inner props are checked in the reconciler.
  type.$$typeof === REACT_MEMO_TYPE)) {
    propTypes = type.propTypes;
  } else {
    return;
  }
  if (propTypes) {
    setCurrentlyValidatingElement(element);
    checkPropTypes(propTypes, element.props, 'prop', name, ReactDebugCurrentFrame.getStackAddendum);
    setCurrentlyValidatingElement(null);
  } else if (type.PropTypes !== undefined && !propTypesMisspellWarningShown) {
    propTypesMisspellWarningShown = true;
    warningWithoutStack$1(false, 'Component %s declared `PropTypes` instead of `propTypes`. Did you misspell the property assignment?', name || 'Unknown');
  }
  if (typeof type.getDefaultProps === 'function') {
    !type.getDefaultProps.isReactClassApproved ? warningWithoutStack$1(false, 'getDefaultProps is only used on classic React.createClass ' + 'definitions. Use a static property named `defaultProps` instead.') : void 0;
  }
}

/**
 * Given a fragment, validate that it can only be provided with fragment props
 * @param {ReactElement} fragment
 */
function validateFragmentProps(fragment) {
  setCurrentlyValidatingElement(fragment);

  var keys = Object.keys(fragment.props);
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    if (key !== 'children' && key !== 'key') {
      warning$1(false, 'Invalid prop `%s` supplied to `React.Fragment`. ' + 'React.Fragment can only have `key` and `children` props.', key);
      break;
    }
  }

  if (fragment.ref !== null) {
    warning$1(false, 'Invalid attribute `ref` supplied to `React.Fragment`.');
  }

  setCurrentlyValidatingElement(null);
}

function createElementWithValidation(type, props, children) {
  var validType = isValidElementType(type);

  // We warn in this case but don't throw. We expect the element creation to
  // succeed and there will likely be errors in render.
  if (!validType) {
    var info = '';
    if (type === undefined || typeof type === 'object' && type !== null && Object.keys(type).length === 0) {
      info += ' You likely forgot to export your component from the file ' + "it's defined in, or you might have mixed up default and named imports.";
    }

    var sourceInfo = getSourceInfoErrorAddendum(props);
    if (sourceInfo) {
      info += sourceInfo;
    } else {
      info += getDeclarationErrorAddendum();
    }

    var typeString = void 0;
    if (type === null) {
      typeString = 'null';
    } else if (Array.isArray(type)) {
      typeString = 'array';
    } else if (type !== undefined && type.$$typeof === REACT_ELEMENT_TYPE) {
      typeString = '<' + (getComponentName(type.type) || 'Unknown') + ' />';
      info = ' Did you accidentally export a JSX literal instead of a component?';
    } else {
      typeString = typeof type;
    }

    warning$1(false, 'React.createElement: type is invalid -- expected a string (for ' + 'built-in components) or a class/function (for composite ' + 'components) but got: %s.%s', typeString, info);
  }

  var element = createElement.apply(this, arguments);

  // The result can be nullish if a mock or a custom function is used.
  // TODO: Drop this when these are no longer allowed as the type argument.
  if (element == null) {
    return element;
  }

  // Skip key warning if the type isn't valid since our key validation logic
  // doesn't expect a non-string/function type and can throw confusing errors.
  // We don't want exception behavior to differ between dev and prod.
  // (Rendering will throw with a helpful message and as soon as the type is
  // fixed, the key warnings will appear.)
  if (validType) {
    for (var i = 2; i < arguments.length; i++) {
      validateChildKeys(arguments[i], type);
    }
  }

  if (type === REACT_FRAGMENT_TYPE) {
    validateFragmentProps(element);
  } else {
    validatePropTypes(element);
  }

  return element;
}

function createFactoryWithValidation(type) {
  var validatedFactory = createElementWithValidation.bind(null, type);
  validatedFactory.type = type;
  // Legacy hook: remove it
  {
    Object.defineProperty(validatedFactory, 'type', {
      enumerable: false,
      get: function () {
        lowPriorityWarning$1(false, 'Factory.type is deprecated. Access the class directly ' + 'before passing it to createFactory.');
        Object.defineProperty(this, 'type', {
          value: type
        });
        return type;
      }
    });
  }

  return validatedFactory;
}

function cloneElementWithValidation(element, props, children) {
  var newElement = cloneElement.apply(this, arguments);
  for (var i = 2; i < arguments.length; i++) {
    validateChildKeys(arguments[i], newElement.type);
  }
  validatePropTypes(newElement);
  return newElement;
}

// Helps identify side effects in begin-phase lifecycle hooks and setState reducers:


// In some cases, StrictMode should also double-render lifecycles.
// This can be confusing for tests though,
// And it can be bad for performance in production.
// This feature flag can be used to control the behavior:


// To preserve the "Pause on caught exceptions" behavior of the debugger, we
// replay the begin phase of a failed component inside invokeGuardedCallback.


// Warn about deprecated, async-unsafe lifecycles; relates to RFC #6:


// Gather advanced timing metrics for Profiler subtrees.


// Trace which interactions trigger each commit.


// Only used in www builds.
 // TODO: true? Here it might just be false.

// Only used in www builds.


// Only used in www builds.


// React Fire: prevent the value and checked attributes from syncing
// with their related DOM properties


// These APIs will no longer be "unstable" in the upcoming 16.7 release,
// Control this behavior with a flag to support 16.6 minor releases in the meanwhile.
var enableStableConcurrentModeAPIs = false;

var React = {
  Children: {
    map: mapChildren,
    forEach: forEachChildren,
    count: countChildren,
    toArray: toArray,
    only: onlyChild
  },

  createRef: createRef,
  Component: Component,
  PureComponent: PureComponent,

  createContext: createContext,
  forwardRef: forwardRef,
  lazy: lazy,
  memo: memo,

  useCallback: useCallback,
  useContext: useContext,
  useEffect: useEffect,
  useImperativeHandle: useImperativeHandle,
  useDebugValue: useDebugValue,
  useLayoutEffect: useLayoutEffect,
  useMemo: useMemo,
  useReducer: useReducer,
  useRef: useRef,
  useState: useState,

  Fragment: REACT_FRAGMENT_TYPE,
  StrictMode: REACT_STRICT_MODE_TYPE,
  Suspense: REACT_SUSPENSE_TYPE,

  createElement: createElementWithValidation,
  cloneElement: cloneElementWithValidation,
  createFactory: createFactoryWithValidation,
  isValidElement: isValidElement,

  version: ReactVersion,

  unstable_ConcurrentMode: REACT_CONCURRENT_MODE_TYPE,
  unstable_Profiler: REACT_PROFILER_TYPE,

  __SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED: ReactSharedInternals
};

// Note: some APIs are added with feature flags.
// Make sure that stable builds for open source
// don't modify the React object to avoid deopts.
// Also let's not expose their names in stable builds.

if (enableStableConcurrentModeAPIs) {
  React.ConcurrentMode = REACT_CONCURRENT_MODE_TYPE;
  React.Profiler = REACT_PROFILER_TYPE;
  React.unstable_ConcurrentMode = undefined;
  React.unstable_Profiler = undefined;
}



var React$2 = Object.freeze({
	default: React
});

var React$3 = ( React$2 && React ) || React$2;

// TODO: decide on the top-level export form.
// This is hacky but makes it work with both Rollup and Jest.
var react = React$3.default || React$3;

module.exports = react;
  })();
}

}).call(this)}).call(this,require('_process'))
},{"_process":11,"object-assign":10,"prop-types/checkPropTypes":12}],16:[function(require,module,exports){
/** @license React v16.8.3
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';var k=require("object-assign"),n="function"===typeof Symbol&&Symbol.for,p=n?Symbol.for("react.element"):60103,q=n?Symbol.for("react.portal"):60106,r=n?Symbol.for("react.fragment"):60107,t=n?Symbol.for("react.strict_mode"):60108,u=n?Symbol.for("react.profiler"):60114,v=n?Symbol.for("react.provider"):60109,w=n?Symbol.for("react.context"):60110,x=n?Symbol.for("react.concurrent_mode"):60111,y=n?Symbol.for("react.forward_ref"):60112,z=n?Symbol.for("react.suspense"):60113,aa=n?Symbol.for("react.memo"):
60115,ba=n?Symbol.for("react.lazy"):60116,A="function"===typeof Symbol&&Symbol.iterator;function ca(a,b,d,c,e,g,h,f){if(!a){a=void 0;if(void 0===b)a=Error("Minified exception occurred; use the non-minified dev environment for the full error message and additional helpful warnings.");else{var l=[d,c,e,g,h,f],m=0;a=Error(b.replace(/%s/g,function(){return l[m++]}));a.name="Invariant Violation"}a.framesToPop=1;throw a;}}
function B(a){for(var b=arguments.length-1,d="https://reactjs.org/docs/error-decoder.html?invariant="+a,c=0;c<b;c++)d+="&args[]="+encodeURIComponent(arguments[c+1]);ca(!1,"Minified React error #"+a+"; visit %s for the full message or use the non-minified dev environment for full errors and additional helpful warnings. ",d)}var C={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},D={};
function E(a,b,d){this.props=a;this.context=b;this.refs=D;this.updater=d||C}E.prototype.isReactComponent={};E.prototype.setState=function(a,b){"object"!==typeof a&&"function"!==typeof a&&null!=a?B("85"):void 0;this.updater.enqueueSetState(this,a,b,"setState")};E.prototype.forceUpdate=function(a){this.updater.enqueueForceUpdate(this,a,"forceUpdate")};function F(){}F.prototype=E.prototype;function G(a,b,d){this.props=a;this.context=b;this.refs=D;this.updater=d||C}var H=G.prototype=new F;
H.constructor=G;k(H,E.prototype);H.isPureReactComponent=!0;var I={current:null},J={current:null},K=Object.prototype.hasOwnProperty,L={key:!0,ref:!0,__self:!0,__source:!0};
function M(a,b,d){var c=void 0,e={},g=null,h=null;if(null!=b)for(c in void 0!==b.ref&&(h=b.ref),void 0!==b.key&&(g=""+b.key),b)K.call(b,c)&&!L.hasOwnProperty(c)&&(e[c]=b[c]);var f=arguments.length-2;if(1===f)e.children=d;else if(1<f){for(var l=Array(f),m=0;m<f;m++)l[m]=arguments[m+2];e.children=l}if(a&&a.defaultProps)for(c in f=a.defaultProps,f)void 0===e[c]&&(e[c]=f[c]);return{$$typeof:p,type:a,key:g,ref:h,props:e,_owner:J.current}}
function da(a,b){return{$$typeof:p,type:a.type,key:b,ref:a.ref,props:a.props,_owner:a._owner}}function N(a){return"object"===typeof a&&null!==a&&a.$$typeof===p}function escape(a){var b={"=":"=0",":":"=2"};return"$"+(""+a).replace(/[=:]/g,function(a){return b[a]})}var O=/\/+/g,P=[];function Q(a,b,d,c){if(P.length){var e=P.pop();e.result=a;e.keyPrefix=b;e.func=d;e.context=c;e.count=0;return e}return{result:a,keyPrefix:b,func:d,context:c,count:0}}
function R(a){a.result=null;a.keyPrefix=null;a.func=null;a.context=null;a.count=0;10>P.length&&P.push(a)}
function S(a,b,d,c){var e=typeof a;if("undefined"===e||"boolean"===e)a=null;var g=!1;if(null===a)g=!0;else switch(e){case "string":case "number":g=!0;break;case "object":switch(a.$$typeof){case p:case q:g=!0}}if(g)return d(c,a,""===b?"."+T(a,0):b),1;g=0;b=""===b?".":b+":";if(Array.isArray(a))for(var h=0;h<a.length;h++){e=a[h];var f=b+T(e,h);g+=S(e,f,d,c)}else if(null===a||"object"!==typeof a?f=null:(f=A&&a[A]||a["@@iterator"],f="function"===typeof f?f:null),"function"===typeof f)for(a=f.call(a),h=
0;!(e=a.next()).done;)e=e.value,f=b+T(e,h++),g+=S(e,f,d,c);else"object"===e&&(d=""+a,B("31","[object Object]"===d?"object with keys {"+Object.keys(a).join(", ")+"}":d,""));return g}function U(a,b,d){return null==a?0:S(a,"",b,d)}function T(a,b){return"object"===typeof a&&null!==a&&null!=a.key?escape(a.key):b.toString(36)}function ea(a,b){a.func.call(a.context,b,a.count++)}
function fa(a,b,d){var c=a.result,e=a.keyPrefix;a=a.func.call(a.context,b,a.count++);Array.isArray(a)?V(a,c,d,function(a){return a}):null!=a&&(N(a)&&(a=da(a,e+(!a.key||b&&b.key===a.key?"":(""+a.key).replace(O,"$&/")+"/")+d)),c.push(a))}function V(a,b,d,c,e){var g="";null!=d&&(g=(""+d).replace(O,"$&/")+"/");b=Q(b,g,c,e);U(a,fa,b);R(b)}function W(){var a=I.current;null===a?B("307"):void 0;return a}
var X={Children:{map:function(a,b,d){if(null==a)return a;var c=[];V(a,c,null,b,d);return c},forEach:function(a,b,d){if(null==a)return a;b=Q(null,null,b,d);U(a,ea,b);R(b)},count:function(a){return U(a,function(){return null},null)},toArray:function(a){var b=[];V(a,b,null,function(a){return a});return b},only:function(a){N(a)?void 0:B("143");return a}},createRef:function(){return{current:null}},Component:E,PureComponent:G,createContext:function(a,b){void 0===b&&(b=null);a={$$typeof:w,_calculateChangedBits:b,
_currentValue:a,_currentValue2:a,_threadCount:0,Provider:null,Consumer:null};a.Provider={$$typeof:v,_context:a};return a.Consumer=a},forwardRef:function(a){return{$$typeof:y,render:a}},lazy:function(a){return{$$typeof:ba,_ctor:a,_status:-1,_result:null}},memo:function(a,b){return{$$typeof:aa,type:a,compare:void 0===b?null:b}},useCallback:function(a,b){return W().useCallback(a,b)},useContext:function(a,b){return W().useContext(a,b)},useEffect:function(a,b){return W().useEffect(a,b)},useImperativeHandle:function(a,
b,d){return W().useImperativeHandle(a,b,d)},useDebugValue:function(){},useLayoutEffect:function(a,b){return W().useLayoutEffect(a,b)},useMemo:function(a,b){return W().useMemo(a,b)},useReducer:function(a,b,d){return W().useReducer(a,b,d)},useRef:function(a){return W().useRef(a)},useState:function(a){return W().useState(a)},Fragment:r,StrictMode:t,Suspense:z,createElement:M,cloneElement:function(a,b,d){null===a||void 0===a?B("267",a):void 0;var c=void 0,e=k({},a.props),g=a.key,h=a.ref,f=a._owner;if(null!=
b){void 0!==b.ref&&(h=b.ref,f=J.current);void 0!==b.key&&(g=""+b.key);var l=void 0;a.type&&a.type.defaultProps&&(l=a.type.defaultProps);for(c in b)K.call(b,c)&&!L.hasOwnProperty(c)&&(e[c]=void 0===b[c]&&void 0!==l?l[c]:b[c])}c=arguments.length-2;if(1===c)e.children=d;else if(1<c){l=Array(c);for(var m=0;m<c;m++)l[m]=arguments[m+2];e.children=l}return{$$typeof:p,type:a.type,key:g,ref:h,props:e,_owner:f}},createFactory:function(a){var b=M.bind(null,a);b.type=a;return b},isValidElement:N,version:"16.8.3",
unstable_ConcurrentMode:x,unstable_Profiler:u,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:{ReactCurrentDispatcher:I,ReactCurrentOwner:J,assign:k}},Y={default:X},Z=Y&&X||Y;module.exports=Z.default||Z;

},{"object-assign":10}],17:[function(require,module,exports){
(function (process){(function (){
'use strict';

if (process.env.NODE_ENV === 'production') {
  module.exports = require('./cjs/react.production.min.js');
} else {
  module.exports = require('./cjs/react.development.js');
}

}).call(this)}).call(this,require('_process'))
},{"./cjs/react.development.js":15,"./cjs/react.production.min.js":16,"_process":11}]},{},[1,2,3,4,5,6,7,8,9]);
