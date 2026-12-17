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
