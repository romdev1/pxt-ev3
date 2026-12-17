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
