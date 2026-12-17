/// <reference path="../node_modules/pxt-core/built/pxtsim.d.ts"/>
/// <reference path="../node_modules/pxt-core/localtypings/pxtarget.d.ts"/>
/// <reference path="../built/common-sim.d.ts"/>
var pxsim;
(function (pxsim) {
    class EV3Board extends pxsim.CoreBoard {
        constructor() {
            super();
            this.inputNodes = [];
            this.outputNodes = [];
            this.motorMap = {
                0x01: 0,
                0x02: 1,
                0x04: 2,
                0x08: 3
            };
            this.bus.setNotify(10000 /* DAL.DEVICE_ID_NOTIFY */, 10001 /* DAL.DEVICE_ID_NOTIFY_ONE */);
            this.brickNode = new pxsim.BrickNode();
            this.outputState = new pxsim.EV3OutputState();
            this.batteryState = new pxsim.EV3BatteryState();
            this.analogState = new pxsim.EV3AnalogState();
            this.uartState = new pxsim.EV3UArtState();
            this.motorState = new pxsim.EV3MotorState();
            this.screenState = new pxsim.ScreenState(["#97b5a6", "#000000"], pxsim.visuals.SCREEN_WIDTH, pxsim.visuals.SCREEN_HEIGHT);
            this.audioState = new pxsim.AudioState();
            this.remoteState = new pxsim.RemoteState();
        }
        receiveMessage(msg) {
            if (!pxsim.runtime || pxsim.runtime.dead)
                return;
            switch (msg.type || "") {
                case "eventbus": {
                    let ev = msg;
                    this.bus.queue(ev.id, ev.eventid, ev.value);
                    break;
                }
                case "serial": {
                    let data = msg.data || "";
                    // TODO
                    break;
                }
            }
        }
        initAsync(msg) {
            super.initAsync(msg);
            const options = (msg.options || {});
            const boardDef = msg.boardDefinition;
            const cmpsList = msg.parts;
            const cmpDefs = msg.partDefinitions || {};
            const fnArgs = msg.fnArgs;
            const opts = {
                state: this,
                boardDef: boardDef,
                partsList: cmpsList,
                partDefs: cmpDefs,
                fnArgs: fnArgs,
                maxWidth: "100%",
                maxHeight: "100%",
                highContrast: msg.highContrast,
                light: msg.light
            };
            this.viewHost = new pxsim.visuals.BoardHost(pxsim.visuals.mkBoardView({
                boardDef,
                visual: boardDef.visual,
                highContrast: msg.highContrast,
                light: msg.light
            }), opts);
            document.body.innerHTML = ""; // clear children
            document.body.className = msg.light ? "light" : "";
            document.body.appendChild(this.view = this.viewHost.getView());
            this.inputNodes = [];
            this.outputNodes = [];
            this.highcontrastMode = msg.highContrast;
            this.lightMode = msg.light;
            return Promise.resolve();
        }
        screenshotAsync(width) {
            return this.viewHost.screenshotAsync(width);
        }
        getBrickNode() {
            return this.brickNode;
        }
        motorUsed(ports, large) {
            for (let i = 0; i < 4 /* DAL.NUM_OUTPUTS */; ++i) {
                const p = 1 << i;
                if (ports & p) {
                    const motorPort = this.motorMap[p];
                    const outputNode = this.outputNodes[motorPort];
                    if (!outputNode) {
                        this.outputNodes[motorPort] = new pxsim.MotorNode(motorPort, large);
                        continue;
                    }
                    if (outputNode && outputNode.isLarge() != large)
                        return false;
                }
            }
            return true;
        }
        getMotor(port, large) {
            const r = [];
            for (let i = 0; i < 4 /* DAL.NUM_OUTPUTS */; ++i) {
                const p = 1 << i;
                if (port & p) {
                    const motorPort = this.motorMap[p];
                    const outputNode = this.outputNodes[motorPort];
                    if (outputNode)
                        r.push(outputNode);
                }
            }
            return r;
        }
        getMotors() {
            return this.outputNodes;
        }
        hasSensor(port) {
            return !!this.inputNodes[port];
        }
        getSensor(port, type) {
            if (!this.inputNodes[port]) {
                switch (type) {
                    case 32 /* DAL.DEVICE_TYPE_GYRO */:
                        this.inputNodes[port] = new pxsim.GyroSensorNode(port);
                        break;
                    case 29 /* DAL.DEVICE_TYPE_COLOR */:
                        this.inputNodes[port] = new pxsim.ColorSensorNode(port);
                        break;
                    case 16 /* DAL.DEVICE_TYPE_TOUCH */:
                        this.inputNodes[port] = new pxsim.TouchSensorNode(port);
                        break;
                    case 30 /* DAL.DEVICE_TYPE_ULTRASONIC */:
                        this.inputNodes[port] = new pxsim.UltrasonicSensorNode(port);
                        break;
                    case 33 /* DAL.DEVICE_TYPE_IR */:
                        this.inputNodes[port] = new pxsim.InfraredSensorNode(port);
                        break;
                    case 1 /* DAL.DEVICE_TYPE_NXT_TOUCH */:
                        this.inputNodes[port] = new pxsim.NXTTouchSensorNode(port);
                        break;
                    case 2 /* DAL.DEVICE_TYPE_NXT_LIGHT */:
                        this.inputNodes[port] = new pxsim.NXTLightSensorNode(port);
                        break;
                    case 3 /* DAL.DEVICE_TYPE_NXT_SOUND */:
                        this.inputNodes[port] = new pxsim.NXTSoundSensorNode(port);
                        break;
                }
            }
            return this.inputNodes[port];
        }
        getInputNodes() {
            return this.inputNodes;
        }
    }
    pxsim.EV3Board = EV3Board;
    function initRuntimeWithDalBoard() {
        pxsim.U.assert(!pxsim.runtime.board);
        let b = new EV3Board();
        pxsim.runtime.board = b;
        pxsim.runtime.postError = (e) => {
            // TODO
            pxsim.runtime.updateDisplay();
            console.log('runtime error: ' + e);
        };
    }
    pxsim.initRuntimeWithDalBoard = initRuntimeWithDalBoard;
    function ev3board() {
        return pxsim.runtime.board;
    }
    pxsim.ev3board = ev3board;
    function inLightMode() {
        return /light=1/i.test(window.location.href) || ev3board().lightMode;
    }
    pxsim.inLightMode = inLightMode;
    function inHighcontrastMode() {
        return ev3board().highcontrastMode;
    }
    pxsim.inHighcontrastMode = inHighcontrastMode;
    if (!pxsim.initCurrentRuntime) {
        pxsim.initCurrentRuntime = initRuntimeWithDalBoard;
    }
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    let AnalogOff;
    (function (AnalogOff) {
        AnalogOff[AnalogOff["InPin1"] = 0] = "InPin1";
        AnalogOff[AnalogOff["InPin6"] = 8] = "InPin6";
        AnalogOff[AnalogOff["OutPin5"] = 16] = "OutPin5";
        AnalogOff[AnalogOff["BatteryTemp"] = 24] = "BatteryTemp";
        AnalogOff[AnalogOff["MotorCurrent"] = 26] = "MotorCurrent";
        AnalogOff[AnalogOff["BatteryCurrent"] = 28] = "BatteryCurrent";
        AnalogOff[AnalogOff["Cell123456"] = 30] = "Cell123456";
        AnalogOff[AnalogOff["Pin1"] = 32] = "Pin1";
        AnalogOff[AnalogOff["Pin6"] = 2432] = "Pin6";
        AnalogOff[AnalogOff["Actual"] = 4832] = "Actual";
        AnalogOff[AnalogOff["LogIn"] = 4840] = "LogIn";
        AnalogOff[AnalogOff["LogOut"] = 4848] = "LogOut";
        AnalogOff[AnalogOff["NxtCol"] = 4856] = "NxtCol";
        AnalogOff[AnalogOff["OutPin5Low"] = 5144] = "OutPin5Low";
        AnalogOff[AnalogOff["Updated"] = 5152] = "Updated";
        AnalogOff[AnalogOff["InDcm"] = 5156] = "InDcm";
        AnalogOff[AnalogOff["InConn"] = 5160] = "InConn";
        AnalogOff[AnalogOff["OutDcm"] = 5164] = "OutDcm";
        AnalogOff[AnalogOff["OutConn"] = 5168] = "OutConn";
        AnalogOff[AnalogOff["Size"] = 5172] = "Size";
    })(AnalogOff = pxsim.AnalogOff || (pxsim.AnalogOff = {}));
    class EV3AnalogState {
        constructor() {
            let data = new Uint8Array(5172);
            pxsim.MMapMethods.register("/dev/lms_analog", {
                data,
                beforeMemRead: () => {
                    //console.log("analog before read");
                    const board = pxsim.ev3board();
                    const battery = board.batteryState.sampleAdc(board);
                    pxsim.util.map16Bit(data, AnalogOff.BatteryTemp, battery.temp);
                    pxsim.util.map16Bit(data, AnalogOff.MotorCurrent, battery.motorCurrent);
                    pxsim.util.map16Bit(data, AnalogOff.BatteryCurrent, battery.batteryCurrent);
                    pxsim.util.map16Bit(data, AnalogOff.Cell123456, battery.cell123456);
                    const inputNodes = board.getInputNodes();
                    for (let port = 0; port < 4 /* DAL.NUM_INPUTS */; port++) {
                        const node = inputNodes[port];
                        if (!node)
                            continue;
                        switch (node.getInterface()) {
                            case pxsim.DeviceInterface.Uart:
                                data[AnalogOff.InConn + port] = 122 /* DAL.CONN_INPUT_UART */;
                                break;
                            case pxsim.DeviceInterface.Analog:
                                data[AnalogOff.InDcm + port] = node.getDeviceType();
                                data[AnalogOff.InConn + port] = (node.getFamily() === pxsim.DeviceFamily.NXT) ? 119 /* DAL.CONN_NXT_DUMB */ : 121 /* DAL.CONN_INPUT_DUMB */;
                                if (node.hasData()) {
                                    //data[AnalogOff.InPin6 + 2 * port] = node.getValue();
                                    pxsim.util.map16Bit(data, node.getAnalogPin() + 2 * port, Math.floor(node.getValue()));
                                }
                                break;
                            case pxsim.DeviceInterface.I2C:
                                data[AnalogOff.InConn + port] = 120 /* DAL.CONN_NXT_IIC */;
                                break;
                            default:
                                data[AnalogOff.InConn + port] = 126 /* DAL.CONN_NONE */;
                                break;
                        }
                    }
                },
                read: buf => {
                    let v = "vSIM";
                    for (let i = 0; i < buf.data.length; ++i)
                        buf.data[i] = v.charCodeAt(i) || 0;
                    return buf.data.length;
                },
                write: buf => {
                    return 2;
                },
                ioctl: (id, buf) => {
                    //console.log("ioctl: " + id);
                    for (let port = 0; port < 4 /* DAL.NUM_INPUTS */; port++) {
                        const connection = buf.data[pxsim.DevConOff.Connection + port];
                        const type = buf.data[pxsim.DevConOff.Type + port];
                        const mode = buf.data[pxsim.DevConOff.Mode + port];
                        //console.log(`${port}, mode: ${mode}`);
                        const node = pxsim.ev3board().getInputNodes()[port];
                        if (node)
                            node.setMode(mode);
                    }
                    return 2;
                }
            });
        }
    }
    pxsim.EV3AnalogState = EV3AnalogState;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    const ADC_REF_MV = 5000; // [mV] ADC full-scale reference voltage
    const ADC_MAX_COUNT = 4095; // [CNT] Maximum 12-bit ADC count
    // Production EV3 (EP2) battery telemetry scaling (matches libs/core/battery.ts)
    const SHUNT_IN_OHMS = 0.05; // [Ohm] Battery current sense shunt resistor (EP2 V0.40+ / production EV3 V0.60)
    const AMP_CIN = 15.0; // [Times] Battery current sense amplifier gain (EP2 V0.40+ / production EV3 V0.60)
    const SHUNT_OUT_OHMS = 0.055; // [Ohm] Motor current sense shunt resistor (matches libs/core/battery.ts)
    const AMP_COUT = 19.0; // [Times] Motor current sense amplifier gain (matches libs/core/battery.ts)
    const VCE_VOLTS = 0.05; // [V] Voltage drop across the power switch transistor
    const AMP_VIN = 0.5; // [Times] Battery voltage divider gain
    // Simulated EV3 brick power profile
    const BATTERY_TEMP_C = 21; // [C] Simulated ambient battery pack temperature
    const IDLE_CURRENT_AMPS = 0.17; // [A] Base EV3 brick idle current with screen on and no load
    const SENSOR_CURRENT_AMPS = 0.01; // [A] Estimated draw per connected input sensor
    const LARGE_MOTOR_FREE_AMPS = 0.15; // [A] Free-running EV3 Large Motor draw at 100% drive
    const MEDIUM_MOTOR_FREE_AMPS = 0.10; // [A] Free-running EV3 Medium Motor draw at 100% drive
    const LARGE_MOTOR_STALL_AMPS = 0.70; // [A] Stalled EV3 Large Motor draw when held manually at 100% drive
    const MEDIUM_MOTOR_STALL_AMPS = 0.40; // [A] Stalled EV3 Medium Motor draw when held manually at 100% drive
    const BATTERY_OCV_VOLTS = 7.62; // [V] Open-circuit voltage of fresh 6xAA cells (Cell1..6)
    const BATTERY_INTERNAL_OHMS = 0.70; // [Ohm] Equivalent internal resistance causing voltage sag under load
    /**
     * Simulates EV3 battery voltage, current, and motor current ADC channels from active sensors and motors.
     */
    class EV3BatteryState {
        voltsToAdcCounts(volts) {
            return Math.round(pxsim.math.clamp(0, ADC_MAX_COUNT, (volts * 1000 * ADC_MAX_COUNT) / ADC_REF_MV));
        }
        /**
         * Samples simulated 12-bit ADC counts for /dev/lms_analog battery telemetry fields.
         */
        sampleAdc(board = pxsim.ev3board()) {
            let sensorCurrentAmps = 0;
            for (const node of board.getInputNodes()) {
                if (node && node.getInterface() !== pxsim.DeviceInterface.None) {
                    sensorCurrentAmps += SENSOR_CURRENT_AMPS;
                }
            }
            let motorCurrentAmps = 0;
            for (const motor of board.getMotors()) {
                if (!motor)
                    continue;
                const driveRatio = Math.min(1, Math.abs(motor.getDriveSpeed()) / 100);
                if (driveRatio <= 0)
                    continue;
                const peakAmps = motor.isStalled()
                    ? (motor.isLarge() ? LARGE_MOTOR_STALL_AMPS : MEDIUM_MOTOR_STALL_AMPS)
                    : (motor.isLarge() ? LARGE_MOTOR_FREE_AMPS : MEDIUM_MOTOR_FREE_AMPS);
                motorCurrentAmps += driveRatio * peakAmps;
            }
            const batteryCurrentAmps = IDLE_CURRENT_AMPS + sensorCurrentAmps + motorCurrentAmps;
            const shuntInVolts = batteryCurrentAmps * SHUNT_IN_OHMS;
            const batteryVolts = Math.max(0, BATTERY_OCV_VOLTS - batteryCurrentAmps * BATTERY_INTERNAL_OHMS);
            const cellAdcVolts = (batteryVolts - shuntInVolts - VCE_VOLTS) * AMP_VIN;
            return {
                temp: BATTERY_TEMP_C,
                motorCurrent: this.voltsToAdcCounts(motorCurrentAmps * SHUNT_OUT_OHMS * AMP_COUT),
                batteryCurrent: this.voltsToAdcCounts(shuntInVolts * AMP_CIN),
                cell123456: this.voltsToAdcCounts(cellAdcVolts)
            };
        }
    }
    pxsim.EV3BatteryState = EV3BatteryState;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    let NodeType;
    (function (NodeType) {
        NodeType[NodeType["Port"] = 0] = "Port";
        NodeType[NodeType["Brick"] = 1] = "Brick";
        NodeType[NodeType["TouchSensor"] = 2] = "TouchSensor";
        NodeType[NodeType["MediumMotor"] = 3] = "MediumMotor";
        NodeType[NodeType["LargeMotor"] = 4] = "LargeMotor";
        NodeType[NodeType["GyroSensor"] = 5] = "GyroSensor";
        NodeType[NodeType["ColorSensor"] = 6] = "ColorSensor";
        NodeType[NodeType["UltrasonicSensor"] = 7] = "UltrasonicSensor";
        NodeType[NodeType["InfraredSensor"] = 8] = "InfraredSensor";
        NodeType[NodeType["NXTTouchSensor"] = 9] = "NXTTouchSensor";
        NodeType[NodeType["NXTLightSensor"] = 10] = "NXTLightSensor";
        NodeType[NodeType["NXTSoundSensor"] = 11] = "NXTSoundSensor";
        NodeType[NodeType["NXTColorSensor"] = 12] = "NXTColorSensor";
        NodeType[NodeType["NXTUltrasonicSensor"] = 13] = "NXTUltrasonicSensor";
    })(NodeType = pxsim.NodeType || (pxsim.NodeType = {}));
    let DeviceFamily;
    (function (DeviceFamily) {
        DeviceFamily[DeviceFamily["EV3"] = 0] = "EV3";
        DeviceFamily[DeviceFamily["NXT"] = 1] = "NXT";
        // HiTechnic,
        // Mindsensors
    })(DeviceFamily = pxsim.DeviceFamily || (pxsim.DeviceFamily = {}));
    let DeviceInterface;
    (function (DeviceInterface) {
        DeviceInterface[DeviceInterface["Analog"] = 0] = "Analog";
        DeviceInterface[DeviceInterface["Uart"] = 1] = "Uart";
        DeviceInterface[DeviceInterface["I2C"] = 2] = "I2C";
        DeviceInterface[DeviceInterface["None"] = 3] = "None";
    })(DeviceInterface = pxsim.DeviceInterface || (pxsim.DeviceInterface = {}));
    class BaseNode {
        constructor(port) {
            this.isOutput = false;
            this.used = false;
            this.changed = true;
            this.port = port;
        }
        didChange() {
            const res = this.changed;
            this.changed = false;
            return res;
        }
        setChangedState() {
            this.changed = true;
        }
        /**
         * Updates any internal state according to the elapsed time since the last call to `updateState`
         * @param elapsed
         */
        updateState(elapsed) {
            // Pass
        }
    }
    pxsim.BaseNode = BaseNode;
})(pxsim || (pxsim = {}));
/// <reference path="./nodeTypes.ts"/>
var pxsim;
(function (pxsim) {
    class PortNode extends pxsim.BaseNode {
        constructor(port) {
            super(port);
            this.id = pxsim.NodeType.Port;
        }
    }
    pxsim.PortNode = PortNode;
    class BrickNode extends pxsim.BaseNode {
        constructor() {
            super(-1);
            this.id = pxsim.NodeType.Brick;
            this.buttonState = new pxsim.EV3ButtonState();
            this.lightState = new pxsim.EV3LightState();
        }
    }
    pxsim.BrickNode = BrickNode;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    class EV3ButtonState extends pxsim.CommonButtonState {
        constructor() {
            super();
            this.buttons = [
                new pxsim.CommonButton(1 /* DAL.BUTTON_ID_UP */),
                new pxsim.CommonButton(2 /* DAL.BUTTON_ID_ENTER */),
                new pxsim.CommonButton(4 /* DAL.BUTTON_ID_DOWN */),
                new pxsim.CommonButton(8 /* DAL.BUTTON_ID_RIGHT */),
                new pxsim.CommonButton(16 /* DAL.BUTTON_ID_LEFT */),
                new pxsim.CommonButton(32 /* DAL.BUTTON_ID_ESCAPE */)
            ];
            let data = new Uint8Array(this.buttons.length);
            pxsim.MMapMethods.register("/dev/lms_ui", {
                data,
                beforeMemRead: () => {
                    for (let i = 0; i < this.buttons.length; ++i) {
                        data[i] = this.buttons[i].isPressed() ? 1 : 0;
                    }
                },
                read: buf => {
                    let v = "vSIM";
                    for (let i = 0; i < buf.data.length; ++i) {
                        buf.data[i] = v.charCodeAt(i) || 0;
                    }
                    return buf.data.length;
                },
                write: buf => {
                    pxsim.output.setLights(buf.data[0] - 48);
                    return 2;
                }
            });
        }
    }
    pxsim.EV3ButtonState = EV3ButtonState;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    class SensorNode extends pxsim.BaseNode {
        constructor(port) {
            super(port);
        }
        getDeviceType() {
            return 126 /* DAL.DEVICE_TYPE_NONE */;
        }
        getFamily() {
            return pxsim.DeviceFamily.EV3;
        }
        getInterface() {
            return pxsim.DeviceInterface.None;
        }
        setMode(mode) {
            this.mode = mode;
            this.changed = true;
            this.modeChanged = true;
            this.modeReturnsArray = false;
        }
        getMode() {
            return this.mode;
        }
        modeChange() {
            const res = this.modeChanged;
            this.modeChanged = false;
            return res;
        }
        hasData() {
            return true;
        }
        returnsArray() {
            return this.modeReturnsArray;
        }
        getValue() {
            return 0;
        }
        getValues() {
            return [this.getValue()];
        }
        valueChange() {
            const res = this.valueChanged;
            this.valueChanged = false;
            return res;
        }
        setChangedState() {
            this.changed = true;
            this.valueChanged = false;
        }
    }
    pxsim.SensorNode = SensorNode;
    class AnalogSensorNode extends SensorNode {
        constructor(port) {
            super(port);
        }
        getInterface() {
            return pxsim.DeviceInterface.Analog;
        }
        getAnalogPin() {
            return pxsim.AnalogOff.InPin6; // Default for EV3 sensor
        }
    }
    pxsim.AnalogSensorNode = AnalogSensorNode;
    class UartSensorNode extends SensorNode {
        constructor(port) {
            super(port);
        }
        getInterface() {
            return pxsim.DeviceInterface.Uart;
        }
        hasChanged() {
            return this.changed;
        }
    }
    pxsim.UartSensorNode = UartSensorNode;
    class I2CSensorNode extends SensorNode {
        constructor(port) {
            super(port);
        }
        getDeviceType() {
            return 100 /* DAL.DEVICE_TYPE_IIC_UNKNOWN */;
        }
        getInterface() {
            return pxsim.DeviceInterface.I2C;
        }
    }
    pxsim.I2CSensorNode = I2CSensorNode;
})(pxsim || (pxsim = {}));
/// <reference path="./sensor.ts"/>
var pxsim;
(function (pxsim) {
    let ColorSensorMode;
    (function (ColorSensorMode) {
        ColorSensorMode[ColorSensorMode["None"] = -1] = "None";
        ColorSensorMode[ColorSensorMode["Reflected"] = 0] = "Reflected";
        ColorSensorMode[ColorSensorMode["Ambient"] = 1] = "Ambient";
        ColorSensorMode[ColorSensorMode["Colors"] = 2] = "Colors";
        ColorSensorMode[ColorSensorMode["RefRaw"] = 3] = "RefRaw";
        ColorSensorMode[ColorSensorMode["RgbRaw"] = 4] = "RgbRaw";
        ColorSensorMode[ColorSensorMode["ColorCal"] = 5] = "ColorCal";
    })(ColorSensorMode = pxsim.ColorSensorMode || (pxsim.ColorSensorMode = {}));
    let ThresholdState;
    (function (ThresholdState) {
        ThresholdState[ThresholdState["Normal"] = 1] = "Normal";
        ThresholdState[ThresholdState["High"] = 2] = "High";
        ThresholdState[ThresholdState["Low"] = 3] = "Low";
    })(ThresholdState = pxsim.ThresholdState || (pxsim.ThresholdState = {}));
    class ColorSensorNode extends pxsim.UartSensorNode {
        constructor(port) {
            super(port);
            this.id = pxsim.NodeType.ColorSensor;
            this.color = 0;
            this.colors = [0, 0, 0];
            this.mode = -1;
            this.modeReturnsArray = false;
        }
        getDeviceType() {
            return 29 /* DAL.DEVICE_TYPE_COLOR */;
        }
        setMode(mode) {
            this.mode = mode;
            if (this.mode == ColorSensorMode.RefRaw) {
                this.color = 512;
                this.colors = [0, 0, 0];
                this.modeReturnsArray = false;
            }
            else if (this.mode == ColorSensorMode.RgbRaw) {
                this.color = 0;
                this.colors = [128, 128, 128];
                this.modeReturnsArray = true;
            }
            else if (this.mode == ColorSensorMode.Colors) {
                this.color = 0; // None defl color
                this.colors = [0, 0, 0];
                this.modeReturnsArray = false;
            }
            else { // Reflection or ambiend light
                this.color = 50;
                this.colors = [0, 0, 0];
                this.modeReturnsArray = false;
            }
            this.changed = true;
            this.modeChanged = true;
        }
        getValue() {
            return this.color;
        }
        getValues() {
            return this.colors;
        }
        setColors(colors) {
            this.colors = colors;
            this.setChangedState();
        }
        setColor(color) {
            this.color = color;
            this.setChangedState();
        }
    }
    pxsim.ColorSensorNode = ColorSensorNode;
})(pxsim || (pxsim = {}));
/// <reference path="../../libs/core/enums.d.ts"/>
var pxsim;
(function (pxsim) {
    var MMapMethods;
    (function (MMapMethods) {
        var BM = pxsim.BufferMethods;
        class MMap extends pxsim.RefObject {
            constructor(impl, len) {
                super();
                this.impl = impl;
                this.len = len;
                if (!impl.data)
                    impl.data = new Uint8Array(this.len);
                if (!impl.afterMemWrite)
                    impl.afterMemWrite = () => { };
                if (!impl.beforeMemRead)
                    impl.beforeMemRead = () => { };
                if (!impl.read)
                    impl.read = () => 0;
                if (!impl.write)
                    impl.write = () => 0;
                if (!impl.ioctl)
                    impl.ioctl = () => -1;
                if (!impl.lseek)
                    impl.lseek = (offset, whence) => -1;
            }
            destroy() {
                // Pass
            }
            buf() {
                const b = pxsim.BufferMethods.createBuffer(this.impl.data.length);
                b.data.set(this.impl.data);
                return b;
            }
        }
        MMapMethods.MMap = MMap;
        MMapMethods.mmapRegistry = {};
        function register(filename, impl) {
            MMapMethods.mmapRegistry[filename] = impl;
        }
        MMapMethods.register = register;
        function setNumber(m, format, offset, value) {
            BM.setNumber(m.buf(), format, offset, value);
            m.impl.afterMemWrite();
        }
        MMapMethods.setNumber = setNumber;
        function getNumber(m, format, offset) {
            m.impl.beforeMemRead();
            return BM.getNumber(m.buf(), format, offset);
        }
        MMapMethods.getNumber = getNumber;
        function slice(m, offset, length) {
            m.impl.beforeMemRead();
            return BM.slice(m.buf(), offset, length);
        }
        MMapMethods.slice = slice;
        function length(m) {
            m.impl.beforeMemRead();
            return m.buf().data.length;
        }
        MMapMethods.length = length;
        function ioctl(m, id, data) {
            return m.impl.ioctl(id, data);
        }
        MMapMethods.ioctl = ioctl;
        function write(m, data) {
            return m.impl.write(data);
        }
        MMapMethods.write = write;
        function read(m, data) {
            return m.impl.read(data);
        }
        MMapMethods.read = read;
        function lseek(m, offset, whence) {
            return m.impl.lseek(offset, whence);
        }
        MMapMethods.lseek = lseek;
    })(MMapMethods = pxsim.MMapMethods || (pxsim.MMapMethods = {}));
})(pxsim || (pxsim = {}));
(function (pxsim) {
    var control;
    (function (control) {
        function mmap(filename, size, offset) {
            let impl = pxsim.MMapMethods.mmapRegistry[filename] || {};
            const m = new pxsim.MMapMethods.MMap(impl, size);
            return m;
        }
        control.mmap = mmap;
    })(control = pxsim.control || (pxsim.control = {}));
})(pxsim || (pxsim = {}));
(function (pxsim) {
    var output;
    (function (output) {
        function createBuffer(size) {
            return pxsim.BufferMethods.createBuffer(size);
        }
        output.createBuffer = createBuffer;
    })(output = pxsim.output || (pxsim.output = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    class GyroSensorNode extends pxsim.UartSensorNode {
        constructor(port) {
            super(port);
            this.id = pxsim.NodeType.GyroSensor;
            this.rate = 0;
        }
        getDeviceType() {
            return 32 /* DAL.DEVICE_TYPE_GYRO */;
        }
        setRate(rate) {
            rate = rate | 0;
            if (this.rate != rate) {
                this.rate = rate;
                this.setChangedState();
            }
        }
        getRate() {
            return this.rate;
        }
        getValue() {
            return this.getRate();
        }
    }
    pxsim.GyroSensorNode = GyroSensorNode;
})(pxsim || (pxsim = {}));
/// <reference path="./sensor.ts"/>
var pxsim;
(function (pxsim) {
    let InfraredRemoteButton;
    (function (InfraredRemoteButton) {
        //% block="center beacon"
        InfraredRemoteButton[InfraredRemoteButton["CenterBeacon"] = 1] = "CenterBeacon";
        //% block="top left"
        InfraredRemoteButton[InfraredRemoteButton["TopLeft"] = 2] = "TopLeft";
        //% block="bottom left"
        InfraredRemoteButton[InfraredRemoteButton["BottomLeft"] = 4] = "BottomLeft";
        //% block="top right"
        InfraredRemoteButton[InfraredRemoteButton["TopRight"] = 8] = "TopRight";
        //% block="bottom right"
        InfraredRemoteButton[InfraredRemoteButton["BottomRight"] = 16] = "BottomRight";
    })(InfraredRemoteButton = pxsim.InfraredRemoteButton || (pxsim.InfraredRemoteButton = {}));
    class RemoteState {
        constructor() {
            this.state = 0;
        }
        unmapButtons() {
            switch (this.state) {
                case InfraredRemoteButton.TopLeft: return 1;
                case InfraredRemoteButton.BottomLeft: return 2;
                case InfraredRemoteButton.TopRight: return 3;
                case InfraredRemoteButton.BottomRight: return 4;
                case InfraredRemoteButton.TopLeft | InfraredRemoteButton.TopRight: return 5;
                case InfraredRemoteButton.TopLeft | InfraredRemoteButton.BottomRight: return 6;
                case InfraredRemoteButton.BottomLeft | InfraredRemoteButton.TopRight: return 7;
                case InfraredRemoteButton.BottomLeft | InfraredRemoteButton.BottomRight: return 8;
                case InfraredRemoteButton.CenterBeacon: return 9;
                case InfraredRemoteButton.BottomLeft | InfraredRemoteButton.TopLeft: return 10;
                case InfraredRemoteButton.TopRight | InfraredRemoteButton.BottomRight: return 11;
                default: return 0;
            }
        }
        setPressed(btns, down) {
            if (down)
                this.state = this.state | btns;
            else
                this.state = ~(~this.state | btns);
        }
    }
    pxsim.RemoteState = RemoteState;
    let InfraredSensorMode;
    (function (InfraredSensorMode) {
        InfraredSensorMode[InfraredSensorMode["None"] = -1] = "None";
        InfraredSensorMode[InfraredSensorMode["Proximity"] = 0] = "Proximity";
        InfraredSensorMode[InfraredSensorMode["Seek"] = 1] = "Seek";
        InfraredSensorMode[InfraredSensorMode["RemoteControl"] = 2] = "RemoteControl";
    })(InfraredSensorMode = pxsim.InfraredSensorMode || (pxsim.InfraredSensorMode = {}));
    class InfraredSensorNode extends pxsim.UartSensorNode {
        constructor(port) {
            super(port);
            this.id = pxsim.NodeType.InfraredSensor;
            this.proximity = 50; // [0..100]
        }
        getDeviceType() {
            return 33 /* DAL.DEVICE_TYPE_IR */;
        }
        setPromixity(proximity) {
            if (this.proximity != proximity) {
                this.proximity = proximity;
                this.setChangedState();
            }
        }
        getValue() {
            switch (this.mode) {
                case InfraredSensorMode.Proximity: return this.proximity;
                case InfraredSensorMode.RemoteControl: return pxsim.ev3board().remoteState.unmapButtons();
                default: return 0;
            }
        }
    }
    pxsim.InfraredSensorNode = InfraredSensorNode;
})(pxsim || (pxsim = {}));
var lf = pxsim.localization.lf;
var pxsim;
(function (pxsim) {
    var motors;
    (function (motors) {
        function portsToString(out) {
            let r = "";
            for (let i = 0; i < 4 /* DAL.NUM_OUTPUTS */; ++i) {
                if (out & (1 << i)) {
                    if (r.length > 0)
                        r += "+";
                    r += "ABCD"[i];
                }
            }
            return r;
        }
        function __motorUsed(ports, large) {
            //console.log("MOTOR INIT " + port);
            if (pxsim.ev3board().motorUsed(ports, large))
                pxsim.runtime.queueDisplayUpdate();
            else
                pxsim.U.userError(`${lf("Multiple motors are connected to Port")} ${portsToString(ports)}`);
        }
        motors.__motorUsed = __motorUsed;
    })(motors = pxsim.motors || (pxsim.motors = {}));
})(pxsim || (pxsim = {}));
(function (pxsim) {
    var sensors;
    (function (sensors) {
        function __sensorUsed(port, type) {
            //console.log("SENSOR INIT " + port + ", type: " + type);
            if (type == 100 /* DAL.DEVICE_TYPE_IIC_UNKNOWN */)
                return; // Ignore IIC        
            if (!pxsim.ev3board().hasSensor(port)) {
                const sensor = pxsim.ev3board().getSensor(port, type);
                pxsim.runtime.queueDisplayUpdate();
            }
            else {
                pxsim.U.userError(`${lf("Multiple sensors are connected to Port")} ${port + 1}`);
            }
        }
        sensors.__sensorUsed = __sensorUsed;
        function __directI2cTransfer(m, cfg, writeBuf, readBuf) {
            return -1;
        }
        sensors.__directI2cTransfer = __directI2cTransfer;
    })(sensors = pxsim.sensors || (pxsim.sensors = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    class EV3LightState {
        constructor() {
            this.lightPattern = 0;
        }
    }
    pxsim.EV3LightState = EV3LightState;
})(pxsim || (pxsim = {}));
(function (pxsim) {
    var output;
    (function (output) {
        function setLights(pattern) {
            const brickState = pxsim.ev3board().getBrickNode();
            const lightState = brickState.lightState;
            if (lightState.lightPattern != pattern) {
                lightState.lightPattern = pattern;
                brickState.setChangedState();
            }
        }
        output.setLights = setLights;
    })(output = pxsim.output || (pxsim.output = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    let MotorDataOff;
    (function (MotorDataOff) {
        MotorDataOff[MotorDataOff["TachoCounts"] = 0] = "TachoCounts";
        MotorDataOff[MotorDataOff["Speed"] = 4] = "Speed";
        MotorDataOff[MotorDataOff["Padding"] = 5] = "Padding";
        MotorDataOff[MotorDataOff["TachoSensor"] = 8] = "TachoSensor";
        MotorDataOff[MotorDataOff["Size"] = 12] = "Size";
    })(MotorDataOff || (MotorDataOff = {}));
    class EV3MotorState {
        constructor() {
            let data = new Uint8Array(12 * 4 /* DAL.NUM_OUTPUTS */);
            pxsim.MMapMethods.register("/dev/lms_motor", {
                data,
                beforeMemRead: () => {
                    const outputs = pxsim.ev3board().outputNodes;
                    // console.log("motor before read");
                    for (let port = 0; port < 4 /* DAL.NUM_OUTPUTS */; ++port) {
                        const output = outputs[port];
                        const speed = output ? outputs[port].getSpeed() : 0;
                        const angle = output ? outputs[port].getAngle() : 0;
                        const tci = MotorDataOff.TachoCounts + port * MotorDataOff.Size;
                        const tsi = MotorDataOff.TachoSensor + port * MotorDataOff.Size;
                        data[tci] = data[tci + 1] = data[tci + 2] = data[tci + 3] = 0; // Tacho count
                        data[MotorDataOff.Speed + port * MotorDataOff.Size] = speed; // Speed
                        data[tsi] = angle & 0xff; // Count
                        data[tsi + 1] = (angle >> 8) & 0xff; // Count
                        data[tsi + 2] = (angle >> 16) & 0xff; // Count
                        data[tsi + 3] = (angle >> 24); // Count
                    }
                },
                read: buf => {
                    let v = "vSIM";
                    for (let i = 0; i < buf.data.length; ++i)
                        buf.data[i] = v.charCodeAt(i) || 0;
                    return buf.data.length;
                },
                write: buf => {
                    if (buf.data.length == 0)
                        return 2;
                    const cmd = buf.data[0];
                    return 2;
                },
                ioctl: (id, buf) => {
                    return 2;
                }
            });
        }
    }
    pxsim.EV3MotorState = EV3MotorState;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    const MIN_RAMP_SPEED = 3;
    class MotorNode extends pxsim.BaseNode {
        constructor(port, large) {
            super(port);
            this.isOutput = true;
            // current state
            this.angle = 0;
            this.tacho = 0;
            this.speed = 0;
            this.manualReferenceAngle = undefined;
            this.manualAngle = undefined;
            this.setLarge(large);
        }
        isReady() {
            return !this.speedCmd;
        }
        getSpeed() {
            return Math.round(this.speed);
        }
        /**
         * Returns the active drive speed (-100..100), preserving commanded speed while held manually.
         */
        getDriveSpeed() {
            if (this.manualAngle !== undefined && (this.started || this.speedCmd)) {
                return this.speedCmdValues && this.speedCmdValues.length ? this.speedCmdValues[0] : 0;
            }
            return this.speed;
        }
        /**
         * Returns true when the motor is actively driven while held manually in the simulator.
         */
        isStalled() {
            return this.manualAngle !== undefined && !!(this.started || this.speedCmd) && this.getDriveSpeed() !== 0;
        }
        getAngle() {
            return Math.round(this.angle);
        }
        // returns the secondary motor if any
        getSynchedMotor() {
            return this._synchedMotor;
        }
        setSpeedCmd(cmd, values) {
            if (this.speedCmd != cmd ||
                JSON.stringify(this.speedCmdValues) != JSON.stringify(values)) {
                this.setChangedState();
            }
            // new command TODO: values
            this.speedCmd = cmd;
            this.speedCmdValues = values;
            this.speedCmdTacho = this.tacho;
            this.speedCmdTime = pxsim.U.now();
            delete this._synchedMotor;
        }
        setSyncCmd(motor, cmd, values) {
            this.setSpeedCmd(cmd, values);
            this._synchedMotor = motor;
        }
        clearSpeedCmd() {
            delete this.speedCmd;
            delete this.speedCmdValues;
            delete this._synchedMotor;
            this.setChangedState();
        }
        clearSyncCmd() {
            if (this._synchedMotor)
                this.clearSpeedCmd();
        }
        setLarge(large) {
            this.id = large ? pxsim.NodeType.LargeMotor : pxsim.NodeType.MediumMotor;
            // large 170 rpm  (https://education.lego.com/en-us/products/ev3-large-servo-motor/45502)
            this.rotationsPerMilliSecond = (large ? 170 : 250) / 60000;
        }
        isLarge() {
            return this.id == pxsim.NodeType.LargeMotor;
        }
        reset() {
            // not sure what reset does...
        }
        clearCount() {
            this.tacho = 0;
            this.angle = 0;
        }
        stop() {
            this.started = false;
            this.clearSpeedCmd();
        }
        start() {
            this.started = true;
        }
        manualMotorDown() {
            this.manualReferenceAngle = this.angle;
            this.manualAngle = 0;
        }
        // position: 0, 360
        manualMotorAngle(angle) {
            this.manualAngle = angle;
        }
        manualMotorUp() {
            delete this.manualReferenceAngle;
            delete this.manualAngle;
        }
        updateState(elapsed) {
            //console.log(`motor: ${elapsed}ms - ${this.speed}% - ${this.angle}> - ${this.tacho}|`)
            const interval = Math.min(20, elapsed);
            let t = 0;
            while (t < elapsed) {
                let dt = interval;
                if (t + dt > elapsed)
                    dt = elapsed - t;
                this.updateStateStep(dt);
                t += dt;
            }
        }
        updateStateStep(elapsed) {
            if (this.manualAngle === undefined) {
                // compute new speed
                switch (this.speedCmd) {
                    case 165 /* DAL.opOutputSpeed */:
                    case 164 /* DAL.opOutputPower */:
                        // assume power == speed
                        // TODO: PID
                        this.speed = this.speedCmdValues[0];
                        break;
                    case 175 /* DAL.opOutputTimeSpeed */:
                    case 173 /* DAL.opOutputTimePower */:
                    case 172 /* DAL.opOutputStepPower */:
                    case 174 /* DAL.opOutputStepSpeed */: {
                        // ramp up, run, ramp down, <brake> using time
                        const speed = this.speedCmdValues[0];
                        const step1 = this.speedCmdValues[1];
                        const step2 = this.speedCmdValues[2];
                        const step3 = this.speedCmdValues[3];
                        const brake = this.speedCmdValues[4];
                        const isTimeCommand = this.speedCmd == 173 /* DAL.opOutputTimePower */ || this.speedCmd == 175 /* DAL.opOutputTimeSpeed */;
                        const dstep = isTimeCommand
                            ? pxsim.U.now() - this.speedCmdTime
                            : this.tacho - this.speedCmdTacho;
                        if (step1 && dstep < step1) { // rampup
                            this.speed = speed * dstep / step1;
                            // ensure non-zero speed
                            this.speed = Math.max(MIN_RAMP_SPEED, Math.ceil(Math.abs(this.speed))) * Math.sign(speed);
                        }
                        else if (dstep < step1 + step2) { // run
                            this.speed = speed;
                        }
                        else if (step2 && dstep < step1 + step2 + step3) {
                            this.speed = speed * (step1 + step2 + step3 - dstep)
                                / (step1 + step2 + step3) + 5;
                            // ensure non-zero speed
                            this.speed = Math.max(MIN_RAMP_SPEED, Math.ceil(Math.abs(this.speed))) * Math.sign(speed);
                        }
                        else {
                            if (brake)
                                this.speed = 0;
                            if (!isTimeCommand) {
                                // we need to patch the actual position of the motor when
                                // finishing the move as our integration step introduce errors
                                const deltaAngle = -Math.sign(speed) * (dstep - (step1 + step2 + step3));
                                if (deltaAngle) {
                                    this.angle += deltaAngle;
                                    this.tacho -= Math.abs(deltaAngle);
                                    this.setChangedState();
                                }
                            }
                            this.clearSpeedCmd();
                        }
                        break;
                    }
                    case 176 /* DAL.opOutputStepSync */:
                    case 177 /* DAL.opOutputTimeSync */: {
                        const otherMotor = this._synchedMotor;
                        const speed = this.speedCmdValues[0];
                        const turnRatio = this.speedCmdValues[1];
                        // if turnratio is negative, right motor at power level
                        // right motor -> this.port > otherMotor.port
                        if (Math.sign(this.port - otherMotor.port) == Math.sign(turnRatio))
                            break; // handled in other motor code
                        const stepsOrTime = this.speedCmdValues[2];
                        const brake = this.speedCmdValues[3];
                        const dstep = this.speedCmd == 177 /* DAL.opOutputTimeSync */
                            ? pxsim.U.now() - this.speedCmdTime
                            : this.tacho - this.speedCmdTacho;
                        // 0 is special case, run infinite
                        if (!stepsOrTime || dstep < stepsOrTime) {
                            this.speed = speed;
                        }
                        else {
                            if (brake)
                                this.speed = 0;
                            this.clearSpeedCmd();
                        }
                        // turn ratio is a bit weird to interpret
                        // see https://communities.theiet.org/blogs/698/1706
                        otherMotor.speed = this.speed * (100 - Math.abs(turnRatio)) / 100;
                        // clamp
                        this.speed = Math.max(-100, Math.min(100, this.speed >> 0));
                        otherMotor.speed = Math.max(-100, Math.min(100, otherMotor.speed >> 0));
                        ;
                        // stop other motor if needed
                        if (!this._synchedMotor) {
                            otherMotor.clearSpeedCmd();
                        }
                        break;
                    }
                }
            }
            else {
                // the user is holding the handle - so position is the angle
                this.speed = 0;
                // rotate by the desired angle change
                this.angle = this.manualReferenceAngle + this.manualAngle;
                this.setChangedState();
            }
            // don't round speed
            // compute delta angle
            const rotations = this.speed / 100 * this.rotationsPerMilliSecond * elapsed;
            const deltaAngle = rotations * 360;
            if (deltaAngle) {
                this.angle += deltaAngle;
                this.tacho += Math.abs(deltaAngle);
                this.setChangedState();
            }
            // if the motor was stopped or there are no speed commands,
            // let it coast to speed 0
            if ((this.manualReferenceAngle === undefined)
                && this.speed && !(this.started || this.speedCmd)) {
                // decay speed 5% per tick
                this.speed = Math.round(Math.max(0, Math.abs(this.speed) - 10) * pxsim.sign(this.speed));
            }
        }
    }
    pxsim.MotorNode = MotorNode;
})(pxsim || (pxsim = {}));
(function (pxsim) {
    // A re-implementation of Math.sign (since IE11 doesn't support it)
    function sign(num) {
        return num ? num < 0 ? -1 : 1 : 0;
    }
    pxsim.sign = sign;
})(pxsim || (pxsim = {}));
/// <reference path="./sensor.ts"/>
var pxsim;
(function (pxsim) {
    let NXTLightSensorMode;
    (function (NXTLightSensorMode) {
        NXTLightSensorMode[NXTLightSensorMode["None"] = -1] = "None";
        NXTLightSensorMode[NXTLightSensorMode["ReflectedLightRaw"] = 0] = "ReflectedLightRaw";
        NXTLightSensorMode[NXTLightSensorMode["ReflectedLight"] = 1] = "ReflectedLight";
        NXTLightSensorMode[NXTLightSensorMode["AmbientLightRaw"] = 2] = "AmbientLightRaw";
        NXTLightSensorMode[NXTLightSensorMode["AmbientLight"] = 3] = "AmbientLight";
    })(NXTLightSensorMode = pxsim.NXTLightSensorMode || (pxsim.NXTLightSensorMode = {}));
    class NXTLightSensorNode extends pxsim.AnalogSensorNode {
        constructor(port) {
            super(port);
            this.id = pxsim.NodeType.NXTLightSensor;
            this.light = 0;
            this.darkReflectedLight = 3372;
            this.brightReflectedLight = 445;
            this.darkAmbientLight = 3411;
            this.brightAmbientLight = 633;
            this.mode = -1;
        }
        getDeviceType() {
            return 2 /* DAL.DEVICE_TYPE_NXT_LIGHT */;
        }
        getFamily() {
            return pxsim.DeviceFamily.NXT;
        }
        getAnalogPin() {
            return pxsim.AnalogOff.InPin1;
        }
        setMode(mode) {
            this.mode = mode;
            if (this.mode == NXTLightSensorMode.ReflectedLight)
                this.light = 1908;
            else if (this.mode == NXTLightSensorMode.AmbientLight)
                this.light = 2022;
            else
                this.light = 2048;
            this.changed = true;
            this.modeChanged = true;
        }
        setLight(light) {
            if (this.light !== light) {
                this.light = light;
                this.setChangedState();
            }
        }
        getValue() {
            return this.light;
        }
    }
    pxsim.NXTLightSensorNode = NXTLightSensorNode;
})(pxsim || (pxsim = {}));
/// <reference path="./sensor.ts"/>
var pxsim;
(function (pxsim) {
    let NXTSoundSensorMode;
    (function (NXTSoundSensorMode) {
        NXTSoundSensorMode[NXTSoundSensorMode["None"] = -1] = "None";
        NXTSoundSensorMode[NXTSoundSensorMode["Db"] = 0] = "Db";
        NXTSoundSensorMode[NXTSoundSensorMode["DbA"] = 1] = "DbA";
        NXTSoundSensorMode[NXTSoundSensorMode["RawDb"] = 2] = "RawDb";
        NXTSoundSensorMode[NXTSoundSensorMode["RawDbA"] = 3] = "RawDbA";
    })(NXTSoundSensorMode = pxsim.NXTSoundSensorMode || (pxsim.NXTSoundSensorMode = {}));
    class NXTSoundSensorNode extends pxsim.AnalogSensorNode {
        constructor(port) {
            super(port);
            this.id = pxsim.NodeType.NXTSoundSensor;
            this.sound = 3890;
            this.silentDb = 4095;
            this.loudDb = 0;
            this.silentDbA = 4095;
            this.loudDbA = 0;
            this.mode = -1;
        }
        getDeviceType() {
            return 3 /* DAL.DEVICE_TYPE_NXT_SOUND */;
        }
        getFamily() {
            return pxsim.DeviceFamily.NXT;
        }
        getAnalogPin() {
            return pxsim.AnalogOff.InPin1;
        }
        setMode(mode) {
            this.mode = mode;
            if (this.mode == NXTSoundSensorMode.Db)
                this.sound = 3890;
            else if (this.mode == NXTSoundSensorMode.DbA)
                this.sound = 3890;
            else
                this.sound = 3890;
            this.changed = true;
            this.modeChanged = true;
        }
        setSound(sound) {
            if (this.sound !== sound) {
                this.sound = sound;
                this.setChangedState();
            }
        }
        getValue() {
            return this.sound;
        }
    }
    pxsim.NXTSoundSensorNode = NXTSoundSensorNode;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    const NXT_TOUCH_SENSOR_ANALOG_RELEASED = 4800;
    class NXTTouchSensorNode extends pxsim.AnalogSensorNode {
        constructor(port) {
            super(port);
            this.id = pxsim.NodeType.NXTTouchSensor;
            this.pressed = [false];
        }
        getDeviceType() {
            return 1 /* DAL.DEVICE_TYPE_NXT_TOUCH */;
        }
        getFamily() {
            return pxsim.DeviceFamily.NXT;
        }
        getAnalogPin() {
            return pxsim.AnalogOff.InPin1;
        }
        getValue() {
            if (this.pressed.length) {
                if (this.pressed.pop())
                    return 0;
            }
            return NXT_TOUCH_SENSOR_ANALOG_RELEASED;
        }
        setPressed(pressed) {
            this.pressed.push(pressed);
            this.setChangedState();
        }
        isPressed() {
            return this.pressed;
        }
        hasData() {
            return this.pressed.length > 0;
        }
    }
    pxsim.NXTTouchSensorNode = NXTTouchSensorNode;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    class EV3OutputState {
        constructor() {
            let data = new Uint8Array(10);
            pxsim.MMapMethods.register("/dev/lms_pwm", {
                data,
                beforeMemRead: () => {
                    //console.log("pwm before read");
                    for (let i = 0; i < 10; ++i)
                        data[i] = 0;
                },
                read: buf => {
                    // console.log("pwm read");
                    if (buf.data.length == 0)
                        return 2;
                    const cmd = buf.data[0];
                    switch (cmd) {
                        case 169 /* DAL.opOutputTest */:
                            const port = buf.data[1];
                            let r = 0;
                            pxsim.ev3board().getMotor(port)
                                .filter(motor => !motor.isReady())
                                .forEach(motor => r |= (1 << motor.port));
                            pxsim.BufferMethods.setNumber(buf, pxsim.BufferMethods.NumberFormat.UInt8LE, 2, r);
                            break;
                        default:
                            let v = "vSIM";
                            for (let i = 0; i < buf.data.length; ++i)
                                buf.data[i] = v.charCodeAt(i) || 0;
                            break;
                    }
                    return buf.data.length;
                },
                write: buf => {
                    if (buf.data.length == 0)
                        return 2;
                    const cmd = buf.data[0];
                    switch (cmd) {
                        case 3 /* DAL.opProgramStart */: {
                            // init
                            return 2;
                        }
                        case 2 /* DAL.opProgramStop */: {
                            // program stop
                            const motors = pxsim.ev3board().getMotors();
                            motors.forEach(motor => motor.stop());
                            return 2;
                        }
                        case 162 /* DAL.opOutputReset */: {
                            // reset
                            const port = buf.data[1];
                            const motors = pxsim.ev3board().getMotor(port);
                            motors.forEach(motor => motor.reset());
                            return 2;
                        }
                        case 178 /* DAL.opOutputClearCount */:
                            const port = buf.data[1];
                            const motors = pxsim.ev3board().getMotor(port);
                            motors.forEach(motor => motor.clearCount());
                            break;
                        case 172 /* DAL.opOutputStepPower */:
                        case 174 /* DAL.opOutputStepSpeed */:
                        case 173 /* DAL.opOutputTimePower */:
                        case 175 /* DAL.opOutputTimeSpeed */: {
                            // step speed
                            const port = buf.data[1];
                            const speed = pxsim.BufferMethods.getNumber(buf, pxsim.BufferMethods.NumberFormat.Int8LE, 2); // signed byte
                            // note that b[3] is padding                            
                            const step1 = pxsim.BufferMethods.getNumber(buf, pxsim.BufferMethods.NumberFormat.Int32LE, 4);
                            const step2 = pxsim.BufferMethods.getNumber(buf, pxsim.BufferMethods.NumberFormat.Int32LE, 8);
                            const step3 = pxsim.BufferMethods.getNumber(buf, pxsim.BufferMethods.NumberFormat.Int32LE, 12);
                            const brake = pxsim.BufferMethods.getNumber(buf, pxsim.BufferMethods.NumberFormat.Int8LE, 16);
                            //console.log(buf);
                            const motors = pxsim.ev3board().getMotor(port);
                            motors.forEach(motor => motor.setSpeedCmd(cmd, [speed, step1, step2, step3, brake]));
                            return 2;
                        }
                        case 176 /* DAL.opOutputStepSync */:
                        case 177 /* DAL.opOutputTimeSync */: {
                            const port = buf.data[1];
                            const speed = pxsim.BufferMethods.getNumber(buf, pxsim.BufferMethods.NumberFormat.Int8LE, 2); // signed byte
                            // note that b[3] is padding
                            const turnRatio = pxsim.BufferMethods.getNumber(buf, pxsim.BufferMethods.NumberFormat.Int16LE, 4);
                            // b[6], b[7] is padding
                            const stepsOrTime = pxsim.BufferMethods.getNumber(buf, pxsim.BufferMethods.NumberFormat.Int32LE, 8);
                            const brake = pxsim.BufferMethods.getNumber(buf, pxsim.BufferMethods.NumberFormat.Int8LE, 12);
                            const motors = pxsim.ev3board().getMotor(port);
                            // cancel any other sync command
                            for (const motor of pxsim.ev3board().getMotors().filter(motor => motors.indexOf(motor) < 0)) {
                                motor.clearSyncCmd();
                            }
                            // apply commands to all motors
                            for (const motor of motors) {
                                const otherMotor = motors.filter(m => m.port != motor.port)[0];
                                motor.setSyncCmd(otherMotor, cmd, [speed, turnRatio, stepsOrTime, brake]);
                            }
                            return 2;
                        }
                        case 163 /* DAL.opOutputStop */: {
                            // stop
                            const port = buf.data[1];
                            const brake = pxsim.BufferMethods.getNumber(buf, pxsim.BufferMethods.NumberFormat.Int8LE, 2);
                            const motors = pxsim.ev3board().getMotor(port);
                            motors.forEach(motor => motor.stop());
                            return 2;
                        }
                        case 164 /* DAL.opOutputPower */:
                        case 165 /* DAL.opOutputSpeed */: {
                            // setSpeed
                            const port = buf.data[1];
                            const speed = pxsim.BufferMethods.getNumber(buf, pxsim.BufferMethods.NumberFormat.Int8LE, 2);
                            const motors = pxsim.ev3board().getMotor(port);
                            motors.forEach(motor => motor.setSpeedCmd(cmd, [speed]));
                            return 2;
                        }
                        case 166 /* DAL.opOutputStart */: {
                            // start
                            const port = buf.data[1];
                            const motors = pxsim.ev3board().getMotor(port);
                            motors.forEach(motor => motor.start());
                            return 2;
                        }
                        case 167 /* DAL.opOutputPolarity */: {
                            console.error("opOutputPolarity not supported");
                            return 2;
                        }
                        case 161 /* DAL.opOutputSetType */: {
                            const portIndex = buf.data[1]; // not a port but a port index 0..3
                            const large = buf.data[2] == 0x07;
                            const motor = pxsim.ev3board().getMotors()[portIndex];
                            if (motor)
                                motor.setLarge(large);
                            return 2;
                        }
                        default:
                            console.warn('unknown cmd: ' + cmd);
                            break;
                    }
                    return 2;
                },
                ioctl: (id, buf) => {
                    return 2;
                }
            });
        }
    }
    pxsim.EV3OutputState = EV3OutputState;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var game;
    (function (game) {
        function takeScreenshot() {
            // TODO
        }
        game.takeScreenshot = takeScreenshot;
    })(game = pxsim.game || (pxsim.game = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var music;
    (function (music) {
        function fromWAV(buf) {
            return buf;
        }
        music.fromWAV = fromWAV;
        function stopAllSounds() {
            pxsim.SoundMethods.stop();
        }
        music.stopAllSounds = stopAllSounds;
        pxsim.music.setVolume = (volume) => {
            pxsim.getAudioState().volume = volume;
        };
        function volume() {
            return pxsim.getAudioState().volume;
        }
        music.volume = volume;
    })(music = pxsim.music || (pxsim.music = {}));
})(pxsim || (pxsim = {}));
(function (pxsim) {
    var SoundMethods;
    (function (SoundMethods) {
        let audio;
        function buffer(buf) {
            return buf;
        }
        SoundMethods.buffer = buffer;
        function play(buf) {
            return pxsim.AudioContextManager.playBufferAsync(buf);
        }
        SoundMethods.play = play;
        function stop() {
            pxsim.AudioContextManager.stop();
        }
        SoundMethods.stop = stop;
    })(SoundMethods = pxsim.SoundMethods || (pxsim.SoundMethods = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var storage;
    (function (storage) {
        // Virtual file system for the browser simulator (Filename -> Content string)
        storage.virtualFS = {};
        function __stringToBuffer(s) {
            if (!s)
                return pxsim.BufferMethods.createBuffer(0);
            // Convert a standard JavaScript string to a Uint8Array for the simulator
            let encoder = new globalThis.TextEncoder();
            return new pxsim.RefBuffer(encoder.encode(s));
        }
        storage.__stringToBuffer = __stringToBuffer;
        function __bufferToString(b) {
            if (!b || !b.data || b.data.length === 0)
                return "";
            // Decode the simulator's byte array back into a standard JavaScript string
            let decoder = new globalThis.TextDecoder();
            return decoder.decode(b.data);
        }
        storage.__bufferToString = __bufferToString;
        function __mkdir(fn) {
            // Directories are simulated flat in the JS object, no action needed
        }
        storage.__mkdir = __mkdir;
        function __unlink(filename) {
            // Delete the file from the virtual file system
            delete storage.virtualFS[filename];
        }
        storage.__unlink = __unlink;
        function __truncate(filename) {
            // Clear or initialize an empty file
            storage.virtualFS[filename] = "";
        }
        storage.__truncate = __truncate;
        /**
         * Factory function to create a fully working MMapImpl structure.
         * This prevents the simulator from returning default -1 values for file operations.
         */
        function createMMapImpl(filename) {
            return {
                data: new Uint8Array([]),
                lseek: (offset, whence) => {
                    // SeekWhence.End (usually 2) is used to query the file size
                    if (whence === 2) {
                        let text = storage.virtualFS[filename] || "";
                        let encoder = new globalThis.TextEncoder();
                        return encoder.encode(text).length; // Return actual byte length instead of -1
                    }
                    return 0; // Seek to the beginning of the file
                },
                read: (buf) => {
                    let text = storage.virtualFS[filename] || "";
                    let encoder = new globalThis.TextEncoder();
                    let uint8 = encoder.encode(text);
                    if (buf && buf.data) {
                        buf.data = uint8; // Copy the file data into the provided read buffer
                    }
                    return uint8.length;
                },
                write: (buf) => {
                    if (!buf || !buf.data)
                        return 0;
                    let decoder = new globalThis.TextDecoder();
                    let text = decoder.decode(buf.data);
                    // Append text data to our virtual file storage
                    storage.virtualFS[filename] = (storage.virtualFS[filename] || "") + text;
                    return buf.data.length;
                }
            };
        }
        storage.createMMapImpl = createMMapImpl;
    })(storage = pxsim.storage || (pxsim.storage = {}));
})(pxsim || (pxsim = {}));
(function (pxsim) {
    var MMapMethods;
    (function (MMapMethods) {
        // Keep a reference to the original registry object
        const originalRegistry = MMapMethods.mmapRegistry;
        /**
         * Registry Hack using a JavaScript Proxy object.
         * Intercepts `mmapRegistry[filename]` access from core `control.mmap` implementation.
         * If MakeCode asks for an unregistered custom user file, we dynamically inject
         * a working MMapImpl instance to prevent RangeError (-1) crashes.
         */
        pxsim.MMapMethods.mmapRegistry = new Proxy(originalRegistry, {
            get: function (target, filename) {
                // If the core platform doesn't have a native simulation for this file name, 
                // supply our custom file simulation logic instead of a blank stub.
                if (!target[filename] && typeof filename === "string") {
                    target[filename] = pxsim.storage.createMMapImpl(filename);
                }
                return target[filename];
            }
        });
    })(MMapMethods = pxsim.MMapMethods || (pxsim.MMapMethods = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    const TOUCH_SENSOR_ANALOG_PRESSED = 2600;
    class TouchSensorNode extends pxsim.AnalogSensorNode {
        constructor(port) {
            super(port);
            this.id = pxsim.NodeType.TouchSensor;
            this.pressed = [];
        }
        setPressed(pressed) {
            this.pressed.push(pressed);
            this.setChangedState();
        }
        isPressed() {
            return this.pressed;
        }
        getValue() {
            if (this.pressed.length) {
                if (this.pressed.pop())
                    return TOUCH_SENSOR_ANALOG_PRESSED;
            }
            return 0;
        }
        getDeviceType() {
            return 16 /* DAL.DEVICE_TYPE_TOUCH */;
        }
        hasData() {
            return this.pressed.length > 0;
        }
    }
    pxsim.TouchSensorNode = TouchSensorNode;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    let UartOff;
    (function (UartOff) {
        UartOff[UartOff["TypeData"] = 0] = "TypeData";
        UartOff[UartOff["Repeat"] = 1792] = "Repeat";
        UartOff[UartOff["Raw"] = 4192] = "Raw";
        UartOff[UartOff["Actual"] = 42592] = "Actual";
        UartOff[UartOff["LogIn"] = 42600] = "LogIn";
        UartOff[UartOff["Status"] = 42608] = "Status";
        UartOff[UartOff["Output"] = 42612] = "Output";
        UartOff[UartOff["OutputLength"] = 42740] = "OutputLength";
        UartOff[UartOff["Size"] = 42744] = "Size";
    })(UartOff || (UartOff = {}));
    let UartStatus;
    (function (UartStatus) {
        UartStatus[UartStatus["UART_PORT_CHANGED"] = 1] = "UART_PORT_CHANGED";
        UartStatus[UartStatus["UART_DATA_READY"] = 8] = "UART_DATA_READY";
    })(UartStatus || (UartStatus = {}));
    let IO;
    (function (IO) {
        IO[IO["UART_SET_CONN"] = 3222041856] = "UART_SET_CONN";
        IO[IO["UART_READ_MODE_INFO"] = 3225187585] = "UART_READ_MODE_INFO";
        IO[IO["UART_NACK_MODE_INFO"] = 3225187586] = "UART_NACK_MODE_INFO";
        IO[IO["UART_CLEAR_CHANGED"] = 3225187587] = "UART_CLEAR_CHANGED";
        IO[IO["IIC_SET_CONN"] = 3222038786] = "IIC_SET_CONN";
        IO[IO["IIC_READ_TYPE_INFO"] = 3225184515] = "IIC_READ_TYPE_INFO";
        IO[IO["IIC_SETUP"] = 3226233093] = "IIC_SETUP";
        IO[IO["IIC_SET"] = 3224135942] = "IIC_SET";
        IO[IO["TST_PIN_ON"] = 3221976065] = "TST_PIN_ON";
        IO[IO["TST_PIN_OFF"] = 3221976066] = "TST_PIN_OFF";
        IO[IO["TST_PIN_READ"] = 3221976067] = "TST_PIN_READ";
        IO[IO["TST_PIN_WRITE"] = 3221976068] = "TST_PIN_WRITE";
        IO[IO["TST_UART_ON"] = 3225973765] = "TST_UART_ON";
        IO[IO["TST_UART_OFF"] = 3225973766] = "TST_UART_OFF";
        IO[IO["TST_UART_EN"] = 3225973767] = "TST_UART_EN";
        IO[IO["TST_UART_DIS"] = 3225973768] = "TST_UART_DIS";
        IO[IO["TST_UART_READ"] = 3225973769] = "TST_UART_READ";
        IO[IO["TST_UART_WRITE"] = 3225973770] = "TST_UART_WRITE";
    })(IO || (IO = {}));
    let DevConOff;
    (function (DevConOff) {
        DevConOff[DevConOff["Connection"] = 0] = "Connection";
        DevConOff[DevConOff["Type"] = 4] = "Type";
        DevConOff[DevConOff["Mode"] = 8] = "Mode";
        DevConOff[DevConOff["Size"] = 12] = "Size";
    })(DevConOff = pxsim.DevConOff || (pxsim.DevConOff = {}));
    let UartCtlOff;
    (function (UartCtlOff) {
        UartCtlOff[UartCtlOff["TypeData"] = 0] = "TypeData";
        UartCtlOff[UartCtlOff["Port"] = 56] = "Port";
        UartCtlOff[UartCtlOff["Mode"] = 57] = "Mode";
        UartCtlOff[UartCtlOff["Size"] = 58] = "Size";
    })(UartCtlOff || (UartCtlOff = {}));
    let TypesOff;
    (function (TypesOff) {
        TypesOff[TypesOff["Name"] = 0] = "Name";
        TypesOff[TypesOff["Type"] = 12] = "Type";
        TypesOff[TypesOff["Connection"] = 13] = "Connection";
        TypesOff[TypesOff["Mode"] = 14] = "Mode";
        TypesOff[TypesOff["DataSets"] = 15] = "DataSets";
        TypesOff[TypesOff["Format"] = 16] = "Format";
        TypesOff[TypesOff["Figures"] = 17] = "Figures";
        TypesOff[TypesOff["Decimals"] = 18] = "Decimals";
        TypesOff[TypesOff["Views"] = 19] = "Views";
        TypesOff[TypesOff["RawMin"] = 20] = "RawMin";
        TypesOff[TypesOff["RawMax"] = 24] = "RawMax";
        TypesOff[TypesOff["PctMin"] = 28] = "PctMin";
        TypesOff[TypesOff["PctMax"] = 32] = "PctMax";
        TypesOff[TypesOff["SiMin"] = 36] = "SiMin";
        TypesOff[TypesOff["SiMax"] = 40] = "SiMax";
        TypesOff[TypesOff["InvalidTime"] = 44] = "InvalidTime";
        TypesOff[TypesOff["IdValue"] = 46] = "IdValue";
        TypesOff[TypesOff["Pins"] = 48] = "Pins";
        TypesOff[TypesOff["Symbol"] = 49] = "Symbol";
        TypesOff[TypesOff["Align"] = 54] = "Align";
        TypesOff[TypesOff["Size"] = 56] = "Size";
    })(TypesOff || (TypesOff = {}));
    class EV3UArtState {
        constructor() {
            let data = new Uint8Array(UartOff.Size);
            pxsim.MMapMethods.register("/dev/lms_uart", {
                data,
                beforeMemRead: () => {
                    //console.log("uart before read");
                    const inputNodes = pxsim.ev3board().getInputNodes();
                    for (let port = 0; port < 4 /* DAL.NUM_INPUTS */; port++) {
                        const node = inputNodes[port];
                        if (node && node.getInterface() === pxsim.DeviceInterface.Uart) {
                            // Actual
                            const index = 0; //UartOff.Actual + port * 2;
                            if (!node.returnsArray()) {
                                const value = Math.round(node.getValue());
                                pxsim.util.map16Bit(data, UartOff.Raw + 32 /* DAL.MAX_DEVICE_DATALENGTH */ * 300 * port + 32 /* DAL.MAX_DEVICE_DATALENGTH */ * index, value);
                            }
                            else {
                                const values = node.getValues();
                                for (let i = 0, offset = 0; i < values.length; i++, offset += 2) {
                                    pxsim.util.map16Bit(data, UartOff.Raw + 32 /* DAL.MAX_DEVICE_DATALENGTH */ * 300 * port + 32 /* DAL.MAX_DEVICE_DATALENGTH */ * index + offset, Math.round(values[i]));
                                }
                            }
                            // Status
                            data[UartOff.Status + port] = node.valueChange() ? UartStatus.UART_PORT_CHANGED : UartStatus.UART_DATA_READY;
                        }
                    }
                },
                read: buf => {
                    let v = "vSIM";
                    // for (let i = 0; i < buf.data.length; ++i) {
                    //     buf.data[i] = v.charCodeAt(i) || 0
                    // }
                    return buf.data.length;
                },
                write: buf => {
                    return 2;
                },
                ioctl: (id, buf) => {
                    switch (id) {
                        case IO.UART_SET_CONN: {
                            // Set mode
                            //console.log("IO.UART_SET_CONN");
                            for (let port = 0; port < 4 /* DAL.NUM_INPUTS */; port++) {
                                const connection = buf.data[DevConOff.Connection + port]; // CONN_NONE, CONN_INPUT_UART
                                const type = buf.data[DevConOff.Type + port];
                                const mode = buf.data[DevConOff.Mode + port];
                                //console.log(`${port}, mode: ${mode}`)
                                const node = pxsim.ev3board().getInputNodes()[port];
                                if (node)
                                    node.setMode(mode);
                            }
                            return 2;
                        }
                        case IO.UART_CLEAR_CHANGED: {
                            //console.log("IO.UART_CLEAR_CHANGED")
                            for (let port = 0; port < 4 /* DAL.NUM_INPUTS */; port++) {
                                const connection = buf.data[DevConOff.Connection + port]; // CONN_NONE, CONN_INPUT_UART
                                const type = buf.data[DevConOff.Type + port];
                                const mode = buf.data[DevConOff.Mode + port];
                                const node = pxsim.ev3board().getInputNodes()[port];
                                if (node)
                                    node.setMode(mode);
                            }
                            return 2;
                        }
                        case IO.UART_READ_MODE_INFO: {
                            //console.log("IO.UART_READ_MODE_INFO")
                            const port = buf.data[UartCtlOff.Port];
                            const mode = buf.data[UartCtlOff.Mode];
                            const node = pxsim.ev3board().getInputNodes()[port];
                            if (node)
                                buf.data[UartCtlOff.TypeData + TypesOff.Type] = node.getDeviceType(); // DEVICE_TYPE_NONE, DEVICE_TYPE_TOUCH, 
                            return 2;
                        }
                    }
                    return 2;
                }
            });
        }
    }
    pxsim.EV3UArtState = EV3UArtState;
})(pxsim || (pxsim = {}));
/// <reference path="./sensor.ts"/>
var pxsim;
(function (pxsim) {
    class UltrasonicSensorNode extends pxsim.UartSensorNode {
        constructor(port) {
            super(port);
            this.id = pxsim.NodeType.UltrasonicSensor;
            this.distance = 127; // in cm
        }
        getDeviceType() {
            return 30 /* DAL.DEVICE_TYPE_ULTRASONIC */;
        }
        setDistance(distance) {
            if (this.distance != distance) {
                this.distance = distance;
                this.setChangedState();
            }
        }
        getValue() {
            return this.distance * 10; // convert to 0.1 cm
        }
    }
    pxsim.UltrasonicSensorNode = UltrasonicSensorNode;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var util;
    (function (util) {
        function map16Bit(buffer, index, value) {
            buffer[index] = value & 0xFF;
            buffer[index + 1] = (value >> 8) & 0xFF;
        }
        util.map16Bit = map16Bit;
    })(util = pxsim.util || (pxsim.util = {}));
})(pxsim || (pxsim = {}));
(function (pxsim) {
    var math;
    (function (math) {
        function map(x, inMin, inMax, outMin, outMax) {
            return (x - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
        }
        math.map = map;
        function clamp(min, max, v) {
            return Math.max(min, Math.min(max, v));
        }
        math.clamp = clamp;
    })(math = pxsim.math || (pxsim.math = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class View {
            constructor() {
                this.rendered = false;
                this.visible = false;
                this.width = 0;
                this.height = 0;
                this.left = 0;
                this.top = 0;
                this.scaleFactor = 1;
                this.hover = false;
            }
            inject(parent, theme, width, visible = true) {
                this.width = width;
                this.theme = theme;
                parent.appendChild(this.getView());
                if (visible) {
                    this.visible = true;
                    this.onComponentInjected();
                }
            }
            getWidth() {
                return this.scaleFactor == undefined ? this.getInnerWidth() : this.getInnerWidth() * this.scaleFactor;
            }
            getHeight() {
                return this.scaleFactor == undefined ? this.getInnerHeight() : this.getInnerHeight() * this.scaleFactor;
            }
            onComponentInjected() {
                // To be overridden by sub class
            }
            onComponentVisible() {
                // To be overridden by sub class
            }
            onComponentHidden() {
                // To be overridden by sub class
            }
            translate(x, y, applyImmediately = true) {
                this.left = x;
                this.top = y;
                if (applyImmediately) {
                    this.updateTransform();
                }
            }
            scale(scaleFactor, applyImmediately = true) {
                this.scaleFactor = scaleFactor;
                if (applyImmediately) {
                    this.updateTransform();
                }
            }
            updateState() {
            }
            updateTheme(theme) {
                this.theme = theme;
                this.updateThemeCore();
            }
            updateThemeCore() {
            }
            setVisible(visible) {
                if (this.rendered) {
                    this.getView().style.display = visible ? 'block' : 'none';
                }
            }
            hasClick() {
                return true;
            }
            registerClick(handler, zoom) {
                this.onClickHandler = handler;
                if (zoom) {
                    this.getView().addEventListener(pxsim.pointerEvents.up, (ev) => {
                        if (!this.getSelected()) {
                            this.onClickHandler(ev);
                            this.setHover(false);
                        }
                    });
                    this.getView().addEventListener(pxsim.pointerEvents.move, () => {
                        if (!this.getSelected()) {
                            this.setHover(true);
                        }
                    });
                    this.getView().addEventListener(pxsim.pointerEvents.leave, () => {
                        this.setHover(false);
                    });
                }
                else {
                    this.getView().addEventListener(pxsim.pointerEvents.up, this.onClickHandler);
                }
            }
            dispose() {
                if (this.onClickHandler)
                    this.getView().removeEventListener(pxsim.pointerEvents.up, this.onClickHandler);
                View.dispose(this);
            }
            getView() {
                if (!this.rendered) {
                    this.element = pxsim.svg.elt("g");
                    View.track(this);
                    const content = this.buildDom();
                    if (content) {
                        this.element.appendChild(content);
                    }
                    this.updateTransform();
                    this.rendered = true;
                }
                return this.element;
            }
            resize(width, height, strict) {
                this.width = width;
                this.height = height;
            }
            getActualHeight() {
                return this.height;
            }
            getActualWidth() {
                return this.width;
            }
            updateTransform() {
                if (this.rendered) {
                    let left = this.left;
                    let top = this.top;
                    let scaleFactor = this.scaleFactor;
                    if (this.hover) {
                        const hoverScaleFactor = scaleFactor + 0.05;
                        // Scale around center of module 
                        const centerX = this.getWidth() / 2;
                        const centerY = this.getHeight() / 2;
                        left = left - centerX * (hoverScaleFactor - 1);
                        top = top - centerY * (hoverScaleFactor - 1);
                        scaleFactor = hoverScaleFactor;
                    }
                    let transform = `translate(${left} ${top})`;
                    if (scaleFactor !== 1) {
                        transform += ` scale(${scaleFactor})`;
                    }
                    this.element.setAttribute("transform", transform);
                }
            }
            static getInstance(element) {
                if (element.hasAttribute("ref-id")) {
                    return View.allViews[element.getAttribute("ref-id")];
                }
                return undefined;
            }
            static track(view) {
                const myId = "id-" + (View.currentId++);
                view.element.setAttribute("ref-id", myId);
                View.allViews[myId] = view;
            }
            static dispose(view) {
                if (view.element) {
                    const id = view.element.getAttribute("ref-id");
                    // TODO: Remove from DOM
                    view.element.parentNode.removeChild(view.element);
                    delete View.allViews[id];
                }
            }
            ///////// HOVERED STATE /////////////
            getHover() {
                return this.hover;
            }
            setHover(hover) {
                if (this.hover != hover) {
                    this.hover = hover;
                    this.updateTransform();
                }
            }
            ///////// SELECTED STATE /////////////
            getSelected() {
                return this.selected;
            }
            setSelected(selected) {
                if (this.selected != selected) {
                    this.selected = selected;
                    this.setChangedState();
                }
            }
            setChangedState() {
                this.changed = true;
            }
            didChange() {
                const res = this.changed;
                this.changed = false;
                return res;
            }
            hasBackground() {
                return false;
            }
        }
        View.currentId = 0;
        View.allViews = {};
        visuals.View = View;
        class SimView extends View {
            constructor(state) {
                super();
                this.state = state;
            }
            getId() {
                return this.state.id;
            }
            getPort() {
                return this.state.port;
            }
            getPaddingRatio() {
                return 0;
            }
            getWiringRatio() {
                return 0.5;
            }
            setSelected(selected) { }
            getView() {
                return super.getView();
            }
            kill() {
            }
        }
        visuals.SimView = SimView;
        class ViewContainer extends View {
            getInnerWidth() {
                return 0;
            }
            getInnerHeight() {
                return 0;
            }
            addView(view) {
                view.inject(this.element, this.theme);
            }
            clear() {
                const markForRemoval = [];
                forEachElement(this.element.childNodes, e => {
                    markForRemoval.push(e);
                });
                markForRemoval.forEach(e => {
                    this.element.removeChild(e);
                });
            }
            onComponentInjected() {
                const observer = new MutationObserver(records => {
                    records.forEach(r => {
                        forEachElement(r.addedNodes, node => {
                            const instance = View.getInstance(node);
                            if (instance) {
                                instance.onComponentVisible();
                            }
                        });
                        forEachElement(r.removedNodes, node => {
                            const instance = View.getInstance(node);
                            if (instance) {
                                instance.onComponentHidden();
                            }
                        });
                    });
                });
                observer.observe(this.element, {
                    childList: true,
                    subtree: true
                });
            }
            buildDom() {
                return undefined;
            }
        }
        visuals.ViewContainer = ViewContainer;
        function forEachElement(nodes, cb) {
            for (let i = 0; i < nodes.length; i++) {
                const node = nodes[i];
                if (node.nodeType === Node.ELEMENT_NODE) {
                    cb(node);
                }
            }
        }
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        function normalizeId(prefix, svgId) {
            return `${prefix}-${svgId}`;
        }
        visuals.normalizeId = normalizeId;
        function normalizeXml(prefix, xml) {
            xml = xml.replace(/id=\"(.*?)\"/g, (m, id) => {
                return `id="${normalizeId(prefix, id)}"`;
            });
            xml = xml.replace(/url\(#(.*?)\)/g, (m, id) => {
                return `url(#${normalizeId(prefix, id)})`;
            });
            xml = xml.replace(/xlink:href=\"#(.*?)\"/g, (m, id) => {
                return `xlink:href="#${normalizeId(prefix, id)}"`;
            });
            return xml;
        }
        visuals.normalizeXml = normalizeXml;
        class ModuleView extends visuals.View {
            constructor(xml, prefix, id, port) {
                super();
                this.xml = xml;
                this.prefix = prefix;
                this.id = id;
                this.port = port;
                this.xml = normalizeXml(this.prefix, xml);
            }
            normalizeXml(xml) {
                return pxsim.visuals.normalizeXml(this.prefix, xml);
            }
            normalizeId(svgId) {
                return `${this.prefix}-${svgId}`;
            }
            getId() {
                return this.id;
            }
            getPort() {
                return this.port;
            }
            getPaddingRatio() {
                return 0;
            }
            getWiringRatio() {
                return 0.5;
            }
            buildDom() {
                this.content = pxsim.svg.parseString(this.xml);
                this.buildDomCore();
                if (pxsim.inLightMode())
                    this.optimizeForLightMode();
                this.attachEvents();
                if (this.hasClick()) {
                    this.content.style.cursor = "pointer";
                }
                return this.content;
            }
            buildDomCore() {
                // Pass
            }
            optimizeForLightMode() {
                // Pass
            }
            getInnerHeight() {
                if (!this.content)
                    return 0;
                if (!this.content.hasAttribute("viewBox")) {
                    return this.getContentHeight();
                }
                return parseFloat(this.content.getAttribute("viewBox").split(" ")[3]);
            }
            getInnerWidth() {
                if (!this.content)
                    return 0;
                if (!this.content.hasAttribute("viewBox")) {
                    return this.getContentWidth();
                }
                return parseFloat(this.content.getAttribute("viewBox").split(" ")[2]);
            }
            getContentHeight() {
                if (!this.content)
                    return 0;
                return parseFloat(this.content.getAttribute("height"));
            }
            getContentWidth() {
                if (!this.content)
                    return 0;
                return parseFloat(this.content.getAttribute("width"));
            }
            attachEvents() {
                // Pass
            }
            resize(width, height, strict) {
                super.resize(width, height);
                this.updateDimensions(width, height);
            }
            updateDimensions(width, height) {
                if (this.content) {
                    const currentWidth = this.getInnerWidth();
                    const currentHeight = this.getInnerHeight();
                    const newHeight = currentHeight / currentWidth * width;
                    const newWidth = currentWidth / currentHeight * height;
                    this.content.setAttribute('width', `${width}`);
                    this.content.setAttribute('height', `${newHeight}`);
                    this.height = newHeight;
                }
            }
            hasClick() {
                return true;
            }
            setSelected(selected) {
                super.setSelected(selected);
                this.updateOpacity();
            }
            updateState() {
                this.updateOpacity();
            }
            updateOpacity() {
                if (this.rendered) {
                    const opacity = this.selected && this.fadeWhenSelected() ? 0.2 : 1;
                    if (this.hasClick() && this.opacity != opacity) {
                        this.opacity = opacity;
                        this.setOpacity(this.opacity);
                    }
                    if (this.hasClick()) {
                        if (this.selected)
                            this.content.style.cursor = "";
                        else
                            this.content.style.cursor = "pointer";
                    }
                }
            }
            fadeWhenSelected() {
                return true;
            }
            setOpacity(opacity) {
                this.element.setAttribute("opacity", `${opacity}`);
            }
        }
        visuals.ModuleView = ModuleView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class PortView extends visuals.ModuleView {
            constructor(port, label) {
                super(visuals.PORT_SVG, "port", pxsim.NodeType.Port, port);
                this.label = label;
            }
            buildDomCore() {
                const textLabel = this.content.getElementById(this.normalizeId("port_text"));
                textLabel.textContent = this.label;
                textLabel.style.userSelect = 'none';
            }
            getPaddingRatio() {
                return 1 / 6;
            }
            hasClick() {
                return false;
            }
        }
        visuals.PortView = PortView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./view.ts" />
/// <reference path="./nodes/moduleView.ts" />
/// <reference path="./nodes/portView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        visuals.BRICK_HEIGHT_RATIO = 1 / 3;
        visuals.MODULE_AND_WIRING_HEIGHT_RATIO = 1 / 3; // For inputs and outputs
        visuals.MODULE_HEIGHT_RATIO = visuals.MODULE_AND_WIRING_HEIGHT_RATIO * 4 / 5;
        visuals.WIRING_HEIGHT_RATIO = visuals.MODULE_AND_WIRING_HEIGHT_RATIO / 5;
        visuals.MODULE_INNER_PADDING_RATIO = 1 / 35;
        visuals.MAX_MODULE_WIDTH = 100;
        visuals.MIN_MODULE_HEIGHT = 40;
        visuals.CLOSE_ICON_GAP_MULTIPLIER = 0.3;
        class LayoutView extends visuals.ViewContainer {
            constructor() {
                super();
                this.inputs = [];
                this.outputs = [];
                this.inputContainers = [];
                this.outputContainers = [];
                this.inputControls = [];
                this.outputControls = [];
                this.inputCloseIcons = [];
                this.outputCloseIcons = [];
                this.inputBackgroundViews = [];
                this.outputBackgroundViews = [];
                this.inputWires = [];
                this.outputWires = [];
                this.renderedViews = {};
                this.hasDimensions = false;
                this.outputContainers = [new visuals.ViewContainer(), new visuals.ViewContainer, new visuals.ViewContainer(), new visuals.ViewContainer()];
                this.inputContainers = [new visuals.ViewContainer(), new visuals.ViewContainer, new visuals.ViewContainer(), new visuals.ViewContainer()];
                this.brick = new visuals.BrickViewPortrait(0);
                this.brickLandscape = new visuals.BrickViewLandscape(0);
                for (let port = 0; port < 4 /* DAL.NUM_OUTPUTS */; port++) {
                    this.outputWires[port] = new visuals.WireView(port);
                }
                for (let port = 0; port < 4 /* DAL.NUM_INPUTS */; port++) {
                    this.inputWires[port] = new visuals.WireView(port);
                }
            }
            layout(width, height) {
                this.hasDimensions = true;
                this.resize(width, height);
                this.scrollGroup.setAttribute("width", width.toString());
                this.scrollGroup.setAttribute("height", height.toString());
                this.position();
            }
            setBrick(brick) {
                this.brick = brick;
                this.brick.inject(this.scrollGroup, this.theme);
                this.brickLandscape.inject(this.scrollGroup, this.theme);
                this.brick.setSelected(false);
                this.brickLandscape.setSelected(true);
                this.brickLandscape.setVisible(false);
                this.position();
            }
            isBrickLandscape() {
                return this.brickInLandscape;
            }
            getBrick() {
                return this.brickInLandscape ? this.getLandscapeBrick() : this.getPortraitBrick();
            }
            getPortraitBrick() {
                return this.brick;
            }
            getLandscapeBrick() {
                return this.brickLandscape;
            }
            unselectBrick() {
                this.brick.setSelected(false);
                this.brickLandscape.setSelected(true);
                this.brickLandscape.setVisible(false);
                this.brickInLandscape = false;
                this.position();
            }
            setlectBrick() {
                this.brick.setSelected(true);
                this.brickLandscape.setSelected(false);
                this.brickLandscape.setVisible(true);
                this.brickInLandscape = true;
                this.position();
            }
            toggleBrickSelect() {
                const selected = this.brickInLandscape;
                if (selected)
                    this.unselectBrick();
                else
                    this.setlectBrick();
            }
            setInput(port, view, control, closeIcon, backgroundView) {
                if (this.inputs[port] != view || this.inputControls[port] != control) {
                    if (this.inputs[port]) {
                        // Remove current input
                        this.inputs[port].dispose();
                    }
                    this.inputs[port] = view;
                    if (this.inputControls[port]) {
                        this.inputControls[port].dispose();
                    }
                    this.inputControls[port] = control;
                    this.inputCloseIcons[port] = closeIcon;
                    this.inputBackgroundViews[port] = backgroundView;
                    this.inputContainers[port].clear();
                    if (control && backgroundView)
                        this.inputContainers[port].addView(backgroundView);
                    this.inputContainers[port].addView(view);
                    if (control)
                        this.inputContainers[port].addView(control);
                    if (view.hasClick())
                        view.registerClick((ev) => {
                            view.setSelected(true);
                            pxsim.runtime.queueDisplayUpdate();
                        }, true);
                    if (control && closeIcon) {
                        this.inputContainers[port].addView(closeIcon);
                        closeIcon.registerClick(() => {
                            // Clear selection
                            view.setSelected(false);
                            pxsim.runtime.queueDisplayUpdate();
                        });
                    }
                }
                this.position();
            }
            setOutput(port, view, control, closeIcon, backgroundView) {
                if (this.outputs[port] != view || this.outputControls[port] != control) {
                    if (this.outputs[port]) {
                        // Remove current output
                        this.outputs[port].dispose();
                    }
                    this.outputs[port] = view;
                    if (this.outputControls[port]) {
                        this.outputControls[port].dispose();
                    }
                    this.outputControls[port] = control;
                    this.outputCloseIcons[port] = closeIcon;
                    this.outputBackgroundViews[port] = backgroundView;
                    this.outputContainers[port].clear();
                    if (control && backgroundView)
                        this.outputContainers[port].addView(backgroundView);
                    this.outputContainers[port].addView(view);
                    if (control)
                        this.outputContainers[port].addView(control);
                    if (view.hasClick())
                        view.registerClick((ev) => {
                            view.setSelected(true);
                            pxsim.runtime.queueDisplayUpdate();
                        }, true);
                    if (control && closeIcon) {
                        this.outputContainers[port].addView(closeIcon);
                        closeIcon.registerClick(() => {
                            // Clear selection
                            view.setSelected(false);
                            pxsim.runtime.queueDisplayUpdate();
                        });
                    }
                }
                this.position();
            }
            buildDom() {
                this.contentGroup = pxsim.svg.elt("g");
                this.scrollGroup = pxsim.svg.child(this.contentGroup, "g");
                this.inputs = [];
                this.outputs = [];
                this.inputControls = [];
                this.outputControls = [];
                // Inject all wires
                for (let port = 0; port < 4 /* DAL.NUM_OUTPUTS */; port++) {
                    this.outputWires[port].inject(this.scrollGroup, this.theme);
                }
                for (let port = 0; port < 4 /* DAL.NUM_INPUTS */; port++) {
                    this.inputWires[port].inject(this.scrollGroup, this.theme);
                }
                // Inject all view containers
                for (let i = 0; i < 4; i++) {
                    this.inputContainers[i].inject(this.scrollGroup, this.theme);
                    this.outputContainers[i].inject(this.scrollGroup, this.theme);
                }
                // Inject all ports
                this.setInput(0, new visuals.PortView(0, '1'));
                this.setInput(1, new visuals.PortView(1, '2'));
                this.setInput(2, new visuals.PortView(2, '3'));
                this.setInput(3, new visuals.PortView(3, '4'));
                this.setOutput(0, new visuals.PortView(0, 'A'));
                this.setOutput(1, new visuals.PortView(1, 'B'));
                this.setOutput(2, new visuals.PortView(2, 'C'));
                this.setOutput(3, new visuals.PortView(3, 'D'));
                return this.contentGroup;
            }
            getInnerWidth() {
                if (!this.hasDimensions) {
                    return 0;
                }
                return this.width;
            }
            getInnerHeight() {
                if (!this.hasDimensions) {
                    return 0;
                }
                return this.height;
            }
            updateTheme(theme) {
                this.inputWires.forEach(n => {
                    n.updateTheme(theme);
                });
                this.outputWires.forEach(n => {
                    n.updateTheme(theme);
                });
                this.inputs.forEach(n => {
                    n.updateTheme(theme);
                });
                this.brick.updateTheme(theme);
                this.brickLandscape.updateTheme(theme);
                this.outputs.forEach(n => {
                    n.updateTheme(theme);
                });
            }
            position() {
                if (!this.hasDimensions) {
                    return;
                }
                this.offsets = [];
                const contentWidth = this.width;
                if (!contentWidth)
                    return;
                const contentHeight = this.height;
                if (!contentHeight)
                    return;
                const noConnections = this.outputs.concat(this.inputs).filter(m => m.getId() != pxsim.NodeType.Port).length == 0;
                this.outputs.concat(this.inputs).forEach(m => m.setVisible(true));
                const moduleHeight = this.getModuleHeight();
                const brickHeight = this.getBrickHeight();
                const brickWidth = this.brick.getInnerWidth() / this.brick.getInnerHeight() * brickHeight;
                const brickPadding = (contentWidth - brickWidth) / 2;
                const modulePadding = this.getModulePadding();
                const moduleSpacing = contentWidth / 4;
                let currentX = this.getModulePadding();
                let currentY = 0;
                this.outputs.forEach((n, i) => {
                    this.outputContainers[i].translate(currentX + (this.getAbosluteModuleWidth() - this.getInnerModuleWidth()) / 2, currentY);
                    if (this.outputs[i]) {
                        const view = this.outputs[i];
                        const outputPadding = this.getInnerModuleWidth() * view.getPaddingRatio();
                        const outputHeight = this.getModuleHeight();
                        const outputWidth = this.getInnerModuleWidth();
                        // Translate and resize view
                        view.resize(outputWidth - outputPadding * 2, outputHeight);
                        // const viewHeight = view.getInnerHeight() / view.getInnerWidth() * outputWidth;
                        // view.translate(outputPadding + ((desiredOutputWidth - outputWidth) / 2), outputHeight - viewHeight, true);
                        const viewHeight = view.getActualHeight();
                        view.translate(outputPadding, outputHeight - viewHeight, true);
                        // Resize control
                        const control = this.outputControls[i];
                        if (control) {
                            const controlWidth = outputWidth;
                            const closeIconOffset = (this.getCloseIconSize() * (1 + visuals.CLOSE_ICON_GAP_MULTIPLIER));
                            const controlHeight = outputHeight - closeIconOffset;
                            control.resize(controlWidth, controlHeight);
                            control.translate((controlWidth - control.getActualWidth()) / 2, closeIconOffset + ((controlHeight - control.getActualHeight()) / 2), true);
                            // Translate and resize close icon
                            const closeIcon = this.outputCloseIcons[i];
                            if (closeIcon) {
                                const closeIconSize = this.getCloseIconSize();
                                closeIcon.resize(closeIconSize, closeIconSize);
                                closeIcon.translate((outputWidth - closeIcon.getActualWidth()) / 2, (visuals.CLOSE_ICON_GAP_MULTIPLIER * closeIcon.getActualHeight()), true);
                            }
                        }
                        // Resize background
                        const backgroundView = this.inputBackgroundViews[i];
                        if (backgroundView) {
                            backgroundView.resize(this.getInnerModuleWidth(), outputHeight);
                            backgroundView.translate(0, 0, true);
                        }
                    }
                    currentX += moduleSpacing;
                });
                currentX = 0;
                currentY = moduleHeight;
                const wireBrickSpacing = brickWidth / 5;
                const wiringYPadding = 5;
                let wireStartX = 0;
                let wireEndX = brickPadding + wireBrickSpacing;
                let wireEndY = currentY + this.getWiringHeight() + wiringYPadding;
                let wireStartY = currentY - wiringYPadding;
                // Draw output lines
                for (let port = 0; port < 4 /* DAL.NUM_OUTPUTS */; port++) {
                    this.outputWires[port].updateDimensions(wireStartX + moduleSpacing * this.outputs[port].getWiringRatio(), wireStartY, wireEndX, wireEndY);
                    this.outputWires[port].setSelected(this.outputs[port].getId() == pxsim.NodeType.Port);
                    wireStartX += moduleSpacing;
                    wireEndX += wireBrickSpacing;
                }
                currentX = brickPadding;
                currentY += this.getWiringHeight();
                // Render the brick in the middle
                this.brick.resize(brickWidth, brickHeight);
                this.brick.translate(currentX, currentY);
                this.brickLandscape.resize(contentWidth, brickHeight);
                this.brickLandscape.translate((contentWidth - this.brickLandscape.getContentWidth()) / 2, currentY);
                currentX = modulePadding;
                currentY += brickHeight + this.getWiringHeight();
                this.inputs.forEach((n, i) => {
                    this.inputContainers[i].translate(currentX + (this.getAbosluteModuleWidth() - this.getInnerModuleWidth()) / 2, currentY);
                    if (this.inputs[i]) {
                        const view = this.inputs[i];
                        const inputPadding = this.getInnerModuleWidth() * view.getPaddingRatio();
                        const inputHeight = this.getModuleHeight();
                        const inputWidth = this.getInnerModuleWidth();
                        // Translate and resize view
                        view.resize(inputWidth - inputPadding * 2, inputHeight);
                        const viewHeight = Math.max(view.getActualHeight(), visuals.MIN_MODULE_HEIGHT);
                        view.translate(inputPadding, 0, true);
                        // Resize control
                        const control = this.inputControls[i];
                        if (control) {
                            const controlWidth = inputWidth;
                            const controlHeight = inputHeight - viewHeight - (this.getCloseIconSize() * (1 + visuals.CLOSE_ICON_GAP_MULTIPLIER));
                            control.resize(controlWidth, controlHeight);
                            control.translate((controlWidth - control.getActualWidth()) / 2, viewHeight + ((controlHeight - control.getActualHeight()) / 2), true);
                            // Translate and resize close icon
                            const closeIcon = this.inputCloseIcons[i];
                            if (closeIcon) {
                                const closeIconSize = this.getCloseIconSize();
                                closeIcon.resize(closeIconSize, closeIconSize);
                                closeIcon.translate((inputWidth - closeIcon.getActualWidth()) / 2, inputHeight - ((1 + visuals.CLOSE_ICON_GAP_MULTIPLIER) * closeIcon.getActualHeight()), true);
                            }
                        }
                        // Resize background
                        const backgroundView = this.inputBackgroundViews[i];
                        if (backgroundView) {
                            backgroundView.resize(this.getInnerModuleWidth(), inputHeight, true);
                            backgroundView.translate(0, 0, true);
                        }
                    }
                    currentX += moduleSpacing;
                });
                wireStartX = moduleSpacing / 2;
                wireEndX = brickPadding + wireBrickSpacing;
                wireEndY = currentY - this.getWiringHeight() - wiringYPadding;
                wireStartY = currentY + wiringYPadding;
                // Draw input lines
                for (let port = 0; port < 4 /* DAL.NUM_INPUTS */; port++) {
                    this.inputWires[port].updateDimensions(wireStartX, wireStartY, wireEndX, wireEndY);
                    this.inputWires[port].setSelected(this.inputs[port].getId() == pxsim.NodeType.Port);
                    wireStartX += moduleSpacing;
                    wireEndX += wireBrickSpacing;
                }
            }
            getBrickHeight() {
                return this.height * visuals.BRICK_HEIGHT_RATIO;
            }
            getWiringHeight() {
                return this.height * visuals.WIRING_HEIGHT_RATIO;
            }
            getModuleBounds() {
                return {
                    width: Math.min(this.getAbosluteModuleWidth(), visuals.MAX_MODULE_WIDTH),
                    height: this.getModuleHeight()
                };
            }
            getModulePadding() {
                return this.getModuleBounds().width / 35;
            }
            getInnerModuleWidth() {
                return this.getModuleBounds().width - (this.getModulePadding() * 2);
            }
            getAbosluteModuleWidth() {
                return this.width / 4;
            }
            getModuleHeight() {
                return this.height * visuals.MODULE_HEIGHT_RATIO;
            }
            getCloseIconSize() {
                return this.getInnerModuleWidth() / 4;
            }
        }
        visuals.LayoutView = LayoutView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./layoutView.ts" />
var pxsim;
(function (pxsim) {
    pxsim.GAME_LOOP_FPS = 32;
})(pxsim || (pxsim = {}));
(function (pxsim) {
    var visuals;
    (function (visuals) {
        const EV3_STYLE = `
        svg.sim {
            margin-bottom:1em;
        }
        svg.sim.grayscale {
            -moz-filter: grayscale(1);
            -webkit-filter: grayscale(1);
            filter: grayscale(1);
        }
        .user-select-none, .sim-button {
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
            user-select: none;
        }
        .sim-button {
            cursor: pointer;
        }
        .sim-button:hover {
            stroke-width: 2px !important;
            stroke: white !important;
        }

        .sim-systemled {
            fill:#333;
            stroke:#555;
            stroke-width: 1px;
        }

        .sim-text {
            font-family:"Lucida Console", Monaco, monospace;
            font-size:8px;
            fill:#fff;
            pointer-events: none;
            user-select: none;
        }
        .sim-text.small {
            font-size:6px;
        }
        .sim-text.medium {
            font-size:16px;
        }
        .sim-text.large {
            font-size:20px;
        }
        .sim-text.number {
            font-family: Courier, Lato, Work Sans, PT Serif, Source Serif Pro;
            /*font-weight: bold;*/
        }
        .sim-text.inverted {
            fill: #5A5A5A; /*#F12B21;*/
        }

        .no-drag, .sim-text, .sim-text-pin {
            user-drag: none;
            user-select: none;
            -moz-user-select: none;
            -webkit-user-drag: none;
            -webkit-user-select: none;
            -ms-user-select: none;
        }

        /* Color Grid */
        .sim-color-grid-circle:hover {
            stroke-width: 0.4;
            stroke: #000;
            cursor: pointer;
        }
        .sim-color-selected {
            stroke-width: 1px !important;
            stroke: #A8AAA8 !important;
        }
        .sim-color-wheel-half:hover {
            stroke-width: 1;
            stroke: #000;
            fill: gray !important;
            cursor: pointer;
        }

        /* Motor slider */
        .sim-motor-btn {
            cursor: pointer;
        }
        .sim-motor-btn:hover .btn {
            stroke-width: 2px;
            stroke: black !important;
        }
    `;
        const EV3_WIDTH = 99.984346;
        const EV3_HEIGHT = 151.66585;
        visuals.SCREEN_WIDTH = 178;
        visuals.SCREEN_HEIGHT = 128;
        visuals.themes = ["#3ADCFE"].map(accent => {
            return {
                accent: accent,
                buttonOuter: "#979797",
                buttonUps: ["#a8aaa8", "#393939", "#a8aaa8", "#a8aaa8", "#a8aaa8", '#a8aaa8'],
                buttonDown: "#000",
                wireColor: '#5A5A5A',
                backgroundViewColor: '#d6edff'
            };
        });
        function randomTheme(highContrast, light) {
            let theme = visuals.themes[Math.floor(Math.random() * visuals.themes.length)];
            if (highContrast) {
                theme = JSON.parse(JSON.stringify(theme));
                theme.highContrast = true;
                theme.wireColor = '#ffffff';
                theme.backgroundViewColor = '#ffffff';
            }
            return theme;
        }
        visuals.randomTheme = randomTheme;
        class EV3View {
            constructor(props) {
                this.props = props;
                this.cachedControlNodes = {};
                this.cachedDisplayViews = {};
                this.cachedCloseIcons = {};
                this.cachedBackgroundViews = {};
                this.width = 0;
                this.height = 0;
                this.running = false;
                this.lastAnimationIds = [];
                this.buildDom();
                const dalBoard = pxsim.board();
                dalBoard.updateSubscribers.push(() => this.updateState());
                if (props && props.wireframe)
                    pxsim.U.addClass(this.element, "sim-wireframe");
                if (props && props.theme)
                    this.updateTheme();
                if (props && props.runtime) {
                    this.board = this.props.runtime.board;
                    this.board.updateSubscribers.push(() => this.updateState());
                    this.updateState();
                }
                pxsim.Runtime.messagePosted = (msg) => {
                    switch (msg.type || "") {
                        case "status": {
                            const state = msg.state;
                            if (state == "killed")
                                this.kill();
                            if (state == "running")
                                this.begin();
                            break;
                        }
                    }
                };
            }
            getView() {
                return {
                    el: this.wrapper,
                    y: 0,
                    x: 0,
                    w: EV3View.BOARD_WIDTH,
                    h: EV3View.BOARD_WIDTH
                };
            }
            getCoord(pinNm) {
                // Not needed
                return undefined;
            }
            highlightPin(pinNm) {
                // Not needed
            }
            getPinDist() {
                // Not needed
                return 10;
            }
            updateTheme() {
                let theme = this.props.theme;
                this.layoutView.updateTheme(theme);
            }
            getControlForNode(id, port, useCache = true) {
                if (useCache && this.cachedControlNodes[id] && this.cachedControlNodes[id][port]) {
                    return this.cachedControlNodes[id][port];
                }
                let view;
                switch (id) {
                    case pxsim.NodeType.ColorSensor: {
                        const state = pxsim.ev3board().getInputNodes()[port];
                        if (state.getMode() == pxsim.ColorSensorMode.Colors) {
                            view = new visuals.ColorGridControl(this.element, this.defs, state, port);
                        }
                        else if (state.getMode() == pxsim.ColorSensorMode.RgbRaw) {
                            view = new visuals.ColorRGBWheelControl(this.element, this.defs, state, port);
                        }
                        else if (state.getMode() == pxsim.ColorSensorMode.Reflected) {
                            view = new visuals.ColorWheelControl(this.element, this.defs, state, port);
                        }
                        else if (state.getMode() == pxsim.ColorSensorMode.RefRaw) {
                            view = new visuals.ColorWheelControl(this.element, this.defs, state, port);
                        }
                        else if (state.getMode() == pxsim.ColorSensorMode.Ambient) {
                            view = new visuals.ColorWheelControl(this.element, this.defs, state, port);
                        }
                        break;
                    }
                    case pxsim.NodeType.UltrasonicSensor: {
                        const state = pxsim.ev3board().getInputNodes()[port];
                        view = new visuals.DistanceSliderControl(this.element, this.defs, state, port);
                        break;
                    }
                    case pxsim.NodeType.InfraredSensor: {
                        const state = pxsim.ev3board().getInputNodes()[port];
                        if (state.getMode() == pxsim.InfraredSensorMode.Proximity)
                            view = new visuals.ProximitySliderControl(this.element, this.defs, state, port);
                        else if (state.getMode() == pxsim.InfraredSensorMode.RemoteControl)
                            view = new visuals.RemoteBeaconButtonsControl(this.element, this.defs, state, port);
                        break;
                    }
                    case pxsim.NodeType.GyroSensor: {
                        const state = pxsim.ev3board().getInputNodes()[port];
                        view = new visuals.RotationSliderControl(this.element, this.defs, state, port);
                        break;
                    }
                    case pxsim.NodeType.NXTLightSensor: {
                        const state = pxsim.ev3board().getInputNodes()[port];
                        if (state.getMode() != pxsim.NXTLightSensorMode.None) {
                            view = new visuals.LightWheelControl(this.element, this.defs, state, port);
                        }
                        break;
                    }
                    case pxsim.NodeType.NXTSoundSensor: {
                        const state = pxsim.ev3board().getInputNodes()[port];
                        if (state.getMode() != pxsim.NXTSoundSensorMode.None) {
                            view = new visuals.SoundLevelControl(this.element, this.defs, state, port);
                        }
                        break;
                    }
                    case pxsim.NodeType.MediumMotor:
                    case pxsim.NodeType.LargeMotor: {
                        const state = pxsim.ev3board().getMotors()[port];
                        view = new visuals.MotorSliderControl(this.element, this.defs, state, port);
                        break;
                    }
                }
                if (view) {
                    if (!this.cachedControlNodes[id])
                        this.cachedControlNodes[id] = [];
                    this.cachedControlNodes[id][port] = view;
                    return view;
                }
                return undefined;
            }
            getDisplayViewForNode(id, port) {
                if (this.cachedDisplayViews[id] && this.cachedDisplayViews[id][port]) {
                    return this.cachedDisplayViews[id][port];
                }
                let view;
                switch (id) {
                    case pxsim.NodeType.TouchSensor:
                        view = new visuals.TouchSensorView(port);
                        break;
                    case pxsim.NodeType.MediumMotor:
                        view = new visuals.MediumMotorView(port);
                        break;
                    case pxsim.NodeType.LargeMotor:
                        view = new visuals.LargeMotorView(port);
                        break;
                    case pxsim.NodeType.GyroSensor:
                        view = new visuals.GyroSensorView(port);
                        break;
                    case pxsim.NodeType.ColorSensor:
                        view = new visuals.ColorSensorView(port);
                        break;
                    case pxsim.NodeType.UltrasonicSensor:
                        view = new visuals.UltrasonicSensorView(port);
                        break;
                    case pxsim.NodeType.InfraredSensor:
                        view = new visuals.InfraredView(port);
                        break;
                    case pxsim.NodeType.NXTTouchSensor:
                        view = new visuals.NXTTouchSensorView(port);
                        break;
                    case pxsim.NodeType.NXTLightSensor:
                        view = new visuals.NXTLightSensorView(port);
                        break;
                    case pxsim.NodeType.NXTSoundSensor:
                        view = new visuals.NXTSoundSensorView(port);
                        break;
                    case pxsim.NodeType.Brick:
                        //return new BrickView(0);
                        view = this.layoutView.getBrick();
                        break;
                }
                if (view) {
                    if (!this.cachedDisplayViews[id])
                        this.cachedDisplayViews[id] = [];
                    this.cachedDisplayViews[id][port] = view;
                    return view;
                }
                return undefined;
            }
            getCloseIconView(port) {
                if (this.cachedCloseIcons[port]) {
                    return this.cachedCloseIcons[port];
                }
                const closeIcon = new visuals.CloseIconControl(this.element, this.defs, new pxsim.PortNode(-1), -1);
                this.cachedCloseIcons[port] = closeIcon;
                return closeIcon;
            }
            getBackgroundView(port) {
                if (this.cachedBackgroundViews[port]) {
                    return this.cachedBackgroundViews[port];
                }
                const backgroundView = new visuals.BackgroundViewControl(this.element, this.defs, new pxsim.PortNode(-1), -1);
                this.cachedBackgroundViews[port] = backgroundView;
                return backgroundView;
            }
            buildDom() {
                this.wrapper = document.createElement('div');
                this.wrapper.style.display = 'inline';
                this.element = pxsim.svg.elt("svg", { height: "100%", width: "100%", "class": "user-select-none" });
                this.defs = pxsim.svg.child(this.element, "defs");
                this.style = pxsim.svg.child(this.element, "style", {});
                this.style.textContent = EV3_STYLE;
                this.layoutView = new visuals.LayoutView();
                this.layoutView.inject(this.element, this.props.theme);
                const brick = new visuals.BrickViewPortrait(-1);
                this.layoutView.setBrick(brick);
                EV3View.isPreviousBrickLandscape() ? this.layoutView.setlectBrick() : this.layoutView.unselectBrick();
                this.resize();
                // Add Screen canvas to board
                this.buildScreenCanvas();
                this.wrapper.appendChild(this.element);
                this.wrapper.appendChild(this.screenCanvas);
                this.wrapper.appendChild(this.screenCanvasTemp);
                window.addEventListener("resize", e => {
                    this.resize();
                });
            }
            resize() {
                if (!this.element)
                    return;
                this.width = document.body.offsetWidth;
                this.height = document.body.offsetHeight;
                this.layoutView.layout(this.width, this.height);
                this.updateState();
                let state = pxsim.ev3board().screenState;
                this.updateScreenStep(state);
            }
            buildScreenCanvas() {
                this.screenCanvas = document.createElement("canvas");
                this.screenCanvas.id = "board-screen-canvas";
                this.screenCanvas.style.userSelect = "none";
                this.screenCanvas.style.msUserSelect = "none";
                this.screenCanvas.style.webkitUserSelect = "none";
                this.screenCanvas.style.MozUserSelect = "none";
                this.screenCanvas.style.position = "absolute";
                this.screenCanvas.addEventListener(pxsim.pointerEvents.up, ev => {
                    this.layoutView.toggleBrickSelect();
                    this.resize();
                });
                /*
                this.screenCanvas.style.cursor = "crosshair";
                this.screenCanvas.onmousemove = (e: MouseEvent) => {
                    const x = e.clientX;
                    const y = e.clientY;
                    const bBox = this.screenCanvas.getBoundingClientRect();
                    this.updateXY(Math.floor((x - bBox.left) / this.screenScaledWidth * SCREEN_WIDTH),
                        Math.floor((y - bBox.top) / this.screenScaledHeight * SCREEN_HEIGHT));
                }
                this.screenCanvas.onmouseleave = () => {
                    this.updateXY(SCREEN_WIDTH, SCREEN_HEIGHT);
                }
                */
                this.screenCanvas.width = visuals.SCREEN_WIDTH;
                this.screenCanvas.height = visuals.SCREEN_HEIGHT;
                this.screenCanvasCtx = this.screenCanvas.getContext("2d");
                this.screenCanvasTemp = document.createElement("canvas");
                this.screenCanvasTemp.width = visuals.SCREEN_WIDTH;
                this.screenCanvasTemp.height = visuals.SCREEN_HEIGHT;
                this.screenCanvasTemp.style.display = 'none';
            }
            kill() {
                this.running = false;
                if (this.lastAnimationIds.length > 0) {
                    this.lastAnimationIds.forEach(animationId => {
                        cancelAnimationFrame(animationId);
                    });
                }
                // Kill the brick
                this.layoutView.getPortraitBrick().kill();
                this.layoutView.getLandscapeBrick().kill();
                // Save previous inputs for the next cycle
                EV3View.previousSelectedInputs = {};
                pxsim.ev3board().getInputNodes().forEach((node, index) => EV3View.previousSelectedInputs[index] = (this.getDisplayViewForNode(node.id, index).getSelected()));
                EV3View.previousSeletedOutputs = {};
                pxsim.ev3board().getMotors().forEach((node, index) => EV3View.previousSeletedOutputs[index] = (this.getDisplayViewForNode(node.id, index).getSelected()));
                EV3View.previousBrickLandscape = this.layoutView.isBrickLandscape();
            }
            static isPreviousInputSelected(index) {
                const previousInput = EV3View.previousSelectedInputs[index];
                delete EV3View.previousSelectedInputs[index];
                return previousInput;
            }
            static isPreviousOutputSelected(index) {
                const previousOutput = EV3View.previousSeletedOutputs[index];
                delete EV3View.previousSeletedOutputs[index];
                return previousOutput;
            }
            static isPreviousBrickLandscape() {
                const b = EV3View.previousBrickLandscape;
                EV3View.previousBrickLandscape = false;
                return !!b;
            }
            begin() {
                this.running = true;
                this.updateState();
            }
            updateState() {
                if (this.lastAnimationIds.length > 0) {
                    this.lastAnimationIds.forEach(animationId => {
                        cancelAnimationFrame(animationId);
                    });
                }
                if (!this.running)
                    return;
                const fps = pxsim.GAME_LOOP_FPS;
                let now;
                let then = pxsim.U.now();
                let interval = 1000 / fps;
                let delta;
                let that = this;
                function loop() {
                    const animationId = requestAnimationFrame(loop);
                    that.lastAnimationIds.push(animationId);
                    now = pxsim.U.now();
                    delta = now - then;
                    if (delta > interval) {
                        then = now;
                        that.updateStateStep(delta);
                    }
                }
                loop();
            }
            updateStateStep(elapsed) {
                const inputNodes = pxsim.ev3board().getInputNodes();
                inputNodes.forEach((node, index) => {
                    node.updateState(elapsed);
                    const view = this.getDisplayViewForNode(node.id, index);
                    if (!node.didChange() && !view.didChange())
                        return;
                    if (view) {
                        const previousSelected = EV3View.isPreviousInputSelected(index);
                        const isSelected = previousSelected != undefined ? previousSelected : view.getSelected();
                        view.setSelected(isSelected);
                        const control = isSelected ? this.getControlForNode(node.id, index, !node.modeChange()) : undefined;
                        const closeIcon = control ? this.getCloseIconView(index + 10) : undefined;
                        const backgroundView = control && view.hasBackground() ? this.getBackgroundView(index + 10) : undefined;
                        this.layoutView.setInput(index, view, control, closeIcon, backgroundView);
                        view.updateState();
                        if (control)
                            control.updateState();
                    }
                });
                const brickNode = pxsim.ev3board().getBrickNode();
                if (brickNode.didChange()) {
                    this.layoutView.getPortraitBrick().updateState();
                    this.layoutView.getLandscapeBrick().updateState();
                }
                const outputNodes = pxsim.ev3board().getMotors();
                outputNodes.forEach((node, index) => {
                    node.updateState(elapsed);
                    const view = this.getDisplayViewForNode(node.id, index);
                    if (!node.didChange() && !view.didChange())
                        return;
                    if (view) {
                        const previousSelected = EV3View.isPreviousOutputSelected(index);
                        const isSelected = previousSelected != undefined ? previousSelected : view.getSelected();
                        view.setSelected(isSelected);
                        const control = isSelected ? this.getControlForNode(node.id, index) : undefined;
                        const closeIcon = control ? this.getCloseIconView(index) : undefined;
                        const backgroundView = control && view.hasBackground() ? this.getBackgroundView(index) : undefined;
                        this.layoutView.setOutput(index, view, control, closeIcon, backgroundView);
                        view.updateState();
                        if (control)
                            control.updateState();
                    }
                });
                let state = pxsim.ev3board().screenState;
                if (state.didChange()) {
                    this.updateScreenStep(state);
                }
            }
            updateScreenStep(state) {
                const isLandscape = this.layoutView.isBrickLandscape();
                const bBox = this.layoutView.getBrick().getScreenBBox();
                if (!bBox || bBox.width == 0)
                    return;
                const scale = (bBox.height - 2) / visuals.SCREEN_HEIGHT;
                this.screenScaledHeight = (bBox.height - 2);
                this.screenScaledWidth = this.screenScaledHeight / visuals.SCREEN_HEIGHT * visuals.SCREEN_WIDTH;
                this.screenCanvas.style.top = `${bBox.top + 1}px`;
                this.screenCanvas.style.left = `${bBox.left + ((bBox.width - this.screenScaledWidth) * 0.5)}px`;
                this.screenCanvas.style.width = `${this.screenScaledWidth}px`;
                this.screenCanvas.style.height = `${this.screenScaledHeight}px`;
                this.screenCanvas.style.cursor = !isLandscape ? "zoom-in" : "zoom-out";
                if (this.screenCanvas.width !== visuals.SCREEN_WIDTH || this.screenCanvas.height !== visuals.SCREEN_HEIGHT) {
                    this.screenCanvas.width = visuals.SCREEN_WIDTH;
                    this.screenCanvas.height = visuals.SCREEN_HEIGHT;
                }
                if (!this.screenCanvasData) {
                    this.screenCanvasData = this.screenCanvasCtx.createImageData(visuals.SCREEN_WIDTH, visuals.SCREEN_HEIGHT);
                }
                new Uint32Array(this.screenCanvasData.data.buffer).set(state.screen);
                this.screenCanvasCtx.putImageData(this.screenCanvasData, 0, 0);
            }
            updateXY(width, height) {
                const screenWidth = Math.max(0, Math.min(visuals.SCREEN_WIDTH, width));
                const screenHeight = Math.max(0, Math.min(visuals.SCREEN_HEIGHT, height));
                console.log(`width: ${screenWidth}, height: ${screenHeight}`);
                // TODO: add a reporter for the hovered XY position
            }
        }
        EV3View.BOARD_WIDTH = 500;
        EV3View.BOARD_HEIGHT = 500;
        EV3View.previousSelectedInputs = {};
        EV3View.previousSeletedOutputs = {};
        visuals.EV3View = EV3View;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        visuals.mkBoardView = (opts) => {
            return new visuals.EV3View({
                runtime: pxsim.runtime,
                theme: visuals.randomTheme(opts.highContrast, opts.light),
                disableTilt: false,
                wireframe: opts.wireframe,
            });
        };
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./nodes/moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        visuals.CONTROL_WIDTH = 76.84;
        visuals.CONTROL_HEIGHT = 112.72;
        visuals.CONTROL_TEXT_COLOR = '#000';
        class ControlView extends visuals.SimView {
            constructor(parent, globalDefs, state, port) {
                super(state);
                this.parent = parent;
                this.globalDefs = globalDefs;
                this.state = state;
                this.port = port;
            }
            getInnerWidth() {
                return visuals.CONTROL_WIDTH;
            }
            getInnerHeight() {
                return visuals.CONTROL_HEIGHT;
            }
            getPaddingRatio() {
                return 0;
            }
            getWiringRatio() {
                return 0.5;
            }
            hasClick() {
                return false;
            }
            buildDom() {
                this.content = pxsim.svg.elt("svg", { viewBox: `0 0 ${this.getInnerWidth()} ${this.getInnerHeight()}` });
                this.content.appendChild(this.getInnerView(this.parent, this.globalDefs));
                return this.content;
            }
            resize(width, height, strict) {
                super.resize(width, height);
                this.updateDimensions(width, height, strict);
            }
            updateDimensions(width, height, strict) {
                width = Math.max(0, width);
                height = Math.max(0, height);
                if (this.content) {
                    const currentWidth = this.getInnerWidth();
                    const currentHeight = this.getInnerHeight();
                    const newHeight = Math.max(0, currentHeight / currentWidth * width);
                    const newWidth = Math.max(0, currentWidth / currentHeight * height);
                    if (strict) {
                        this.content.setAttribute('width', `${width}`);
                        this.content.setAttribute('height', `${height}`);
                    }
                    else if (newHeight > height) {
                        // scale width instead
                        this.content.setAttribute('width', `${newWidth}`);
                        this.content.setAttribute('height', `${height}`);
                        this.width = newWidth;
                    }
                    else {
                        this.content.setAttribute('width', `${width}`);
                        this.content.setAttribute('height', `${newHeight}`);
                        this.height = newHeight;
                    }
                }
            }
            onComponentVisible() {
                // Pass
            }
        }
        visuals.ControlView = ControlView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        function touchEvents(e, move, down, up) {
            if (Array.isArray(e)) {
                e.forEach(el => bindEvents(el, move, down, up));
            }
            else {
                bindEvents(e, move, down, up);
            }
        }
        visuals.touchEvents = touchEvents;
        function bindEvents(e, move, down, up) {
            const moveEvent = move ? (ev) => {
                move.call(this, ev);
                ev.preventDefault();
                ev.stopPropagation();
            } : undefined;
            const enterEvent = move ? (ev) => {
                if (ev.buttons != 1) {
                    // cancel all events when we re-enter without a button down
                    upEvent(ev);
                }
            } : undefined;
            const upEvent = up ? (ev) => {
                up.call(this, ev);
                ev.preventDefault();
                ev.stopPropagation();
                // Unregister document up and move events
                if (window.PointerEvent) {
                    if (moveEvent)
                        document.removeEventListener("pointermove", moveEvent);
                    if (upEvent)
                        document.removeEventListener("pointerup", upEvent);
                    if (upEvent)
                        document.removeEventListener("pointercancel", upEvent);
                    if (moveEvent)
                        document.removeEventListener("pointerenter", enterEvent);
                }
                else {
                    if (moveEvent)
                        document.removeEventListener("mousemove", moveEvent);
                    if (upEvent)
                        document.removeEventListener("mouseup", upEvent);
                    if (moveEvent)
                        document.removeEventListener("mouseenter", enterEvent);
                    if (pxsim.svg.isTouchEnabled()) {
                        if (moveEvent)
                            document.removeEventListener("touchmove", moveEvent);
                        if (upEvent)
                            document.removeEventListener("touchend", upEvent);
                        if (upEvent)
                            document.removeEventListener("touchcancel", upEvent);
                    }
                }
            } : undefined;
            const downEvent = down ? (ev) => {
                down.call(this, ev);
                ev.preventDefault();
                ev.stopPropagation();
                // Register document up and move events
                if (window.PointerEvent) {
                    if (moveEvent)
                        document.addEventListener("pointermove", moveEvent);
                    if (upEvent)
                        document.addEventListener("pointerup", upEvent);
                    if (upEvent)
                        document.addEventListener("pointercancel", upEvent);
                    if (moveEvent)
                        document.addEventListener("pointerenter", enterEvent);
                }
                else {
                    if (moveEvent)
                        document.addEventListener("mousemove", moveEvent);
                    if (upEvent)
                        document.addEventListener("mouseup", upEvent);
                    if (moveEvent)
                        document.addEventListener("mouseenter", enterEvent);
                    if (pxsim.svg.isTouchEnabled()) {
                        if (moveEvent)
                            document.addEventListener("touchmove", moveEvent);
                        if (upEvent)
                            document.addEventListener("touchend", upEvent);
                        if (upEvent)
                            document.addEventListener("touchcancel", upEvent);
                    }
                }
            } : undefined;
            if (window.PointerEvent) {
                if (downEvent)
                    e.addEventListener("pointerdown", downEvent);
            }
            else {
                if (downEvent)
                    e.addEventListener("mousedown", downEvent);
                if (pxsim.svg.isTouchEnabled()) {
                    if (downEvent)
                        e.addEventListener("touchstart", downEvent);
                }
            }
        }
        function createGradient(id, opts) {
            const g = pxsim.svg.elt("linearGradient");
            g.setAttribute("id", id);
            opts.stops.forEach(stop => {
                let offset;
                if (typeof stop.offset === "number") {
                    offset = stop.offset + "%";
                }
                else {
                    offset = stop.offset;
                }
                pxsim.svg.child(g, "stop", { offset, "stop-color": stop.color });
            });
            return g;
        }
        visuals.createGradient = createGradient;
        function updateGradient(gradient, opts) {
            let j = 0;
            forEachElement(gradient.childNodes, (e, i) => {
                if (i < opts.stops.length) {
                    const stop = opts.stops[i];
                    e.setAttribute("offset", offsetString(stop.offset));
                    e.setAttribute("stop-color", stop.color);
                }
                else {
                    gradient.removeChild(e);
                }
                j = i + 1;
            });
            for (; j < opts.stops.length; j++) {
                const stop = opts.stops[j];
                pxsim.svg.child(gradient, "stop", { offset: offsetString(stop.offset), "stop-color": stop.color });
            }
        }
        visuals.updateGradient = updateGradient;
        function forEachElement(nodes, cb) {
            let index = 0;
            for (let i = 0; i < nodes.length; i++) {
                const node = nodes[i];
                if (node.nodeType === Node.ELEMENT_NODE) {
                    cb(node, index);
                    ++index;
                }
            }
        }
        visuals.forEachElement = forEachElement;
        function offsetString(offset) {
            return (typeof offset === "number") ? offset + "%" : offset;
        }
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./nodes/moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class WireView extends visuals.View {
            constructor(port) {
                super();
                this.port = port;
            }
            isRendered() {
                return !!this.wire;
            }
            updateDimensions(startX, startY, endX, endY) {
                this.startX = startX;
                this.startY = startY;
                this.endX = endX;
                this.endY = endY;
                this.hasDimensions = true;
                this.updatePath();
            }
            buildDom() {
                this.wire = pxsim.svg.elt("svg", { height: "100%", width: "100%" });
                this.path = pxsim.svg.child(this.wire, "path", {
                    'd': '',
                    'fill': 'transparent',
                    'stroke': '#5A5A5A',
                    'stroke-width': '3px'
                });
                this.setSelected(true);
                return this.wire;
            }
            updateThemeCore() {
                let theme = this.theme;
                this.path.setAttribute('stroke', theme.wireColor);
            }
            updatePath() {
                if (!this.hasDimensions)
                    return;
                const height = this.endY - this.startY;
                const thirdHeight = height / 3;
                const middleHeight = this.port == 1 || this.port == 2 ? thirdHeight : thirdHeight * 2;
                let d = `M${this.startX} ${this.startY}`;
                d += ` L${this.startX} ${this.startY + middleHeight}`;
                d += ` L${this.endX} ${this.startY + middleHeight}`;
                d += ` L${this.endX} ${this.endY}`;
                this.path.setAttribute('d', d);
            }
            getId() {
                return -2;
            }
            getPort() {
                return this.port;
            }
            getPaddingRatio() {
                return 0;
            }
            getWiringRatio() {
                return 0.5;
            }
            getInnerWidth() {
                return visuals.CONTROL_WIDTH;
            }
            getInnerHeight() {
                return visuals.CONTROL_HEIGHT;
            }
            setSelected(selected) {
                super.setSelected(selected);
                this.updateOpacity();
            }
            updateOpacity() {
                const opacity = this.selected ? "0.2" : "1";
                this.setOpacity(opacity);
            }
            setOpacity(opacity) {
                this.element.setAttribute("opacity", opacity);
            }
            hasClick() {
                return false;
            }
        }
        visuals.WireView = WireView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    pxsim.COLOR_SENSOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 33.22 34"><defs><linearGradient id="linear-gradient" x1="-448.15" y1="475.99" x2="-448.15" y2="475.83" gradientTransform="matrix(32.16 0 0 -33.37 14429.08 15914.64)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a8aaa8"/><stop offset="1" stop-color="#535453"/></linearGradient></defs><g style="isolation:isolate"><g id="svg41"><g id="color_box" data-name="color box"><g id="color_grey" data-name="color grey"><path id="color_sideboxes" data-name="color sideboxes" d="M2.14 9.19H34a.7.7 0 0 1 .7.7V28a.7.7 0 0 1-.7.7H2.14a.7.7 0 0 1-.7-.7V9.89a.7.7 0 0 1 .7-.7z" transform="translate(-1.44 -1.6)" fill="#a8aaa8"/><g id="color_bigbox-2" data-name="color bigbox-2"><image width="33" height="34" transform="translate(.06)" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAjCAYAAADxG9hnAAAACXBIWXMAAAsSAAALEgHS3X78AAAAzUlEQVRYR+3YMU4DMRBG4W8Q5eYMUEMuw/3ScQDugkTPcoSsa4ZibYjcUMVQ+Ekjj+Tif7YrT2Sm/8BtayIisOCurtemYEXJzIzMFBEL7vGIJ7vMtVnxgje8q09zxAmvOONzQJ1r3gnH9jQLHuw3cmMMB3tewXIZGrVG8p056vS/MkV6pkjPFOmZIj1TpGeK9EyRninSM0V6pkjPFOmZIj2XIn81n0h+RAo+sNWNUbXV3NI+4Sueaz9iJNFouWu0iVFEHIwb0jQK1szcvgDqy2NNnOFs5AAAAABJRU5ErkJggg==" style="mix-blend-mode:multiply" opacity=".3"/><path id="color_bigbox-2_path" d="M5 3.33h26c1 0 1.78.57 1.78 1.27v28.17c0 .7-.8 1.27-1.78 1.27H5c-1 0-1.78-.57-1.78-1.27V4.6c.03-.7.83-1.27 1.78-1.27z" transform="translate(-1.44 -1.6)" fill="url(#linear-gradient)"/></g><path id="color_side_black_4" data-name="color side black 4" d="M31.83 10.38h.7v5.58h-.7z"/><path id="color_side_black_3" data-name="color side black 3" d="M.84 10.38h.7v5.58h-.7z"/><path id="color_side_black_2" data-name="color side black 2" d="M31.83 18.34h.7v5.58h-.7z"/><path id="color_side_black1" data-name="color side black1" d="M.84 18.34h.7v5.58h-.7z"/></g><path id="color_red" data-name="color red" d="M11.63 23.43a6.32 6.32 0 0 1 .15-1.37 8.79 8.79 0 1 1 12.54 0 6.42 6.42 0 1 1-12.55 2.7 6.61 6.61 0 0 1-.15-1.33z" transform="translate(-1.44 -1.6)" fill="#d42715"/><path id="color_black" data-name="color black" d="M13.11 23.43a4.89 4.89 0 0 1 .34-1.81 7.4 7.4 0 1 1 10.4-1.2 7.32 7.32 0 0 1-1.18 1.18 5 5 0 1 1-9.56 1.83z" transform="translate(-1.44 -1.6)"/><g id="color_sensors" data-name="color sensors" fill="#f1f1f1"><circle id="color_sensor_white_big" data-name="color sensor white big" cx="16.61" cy="14.43" r="3.35"/><circle id="color_sensor_white_small" data-name="color sensor white small" cx="16.61" cy="21.69" r="1.81"/></g></g></g></g></svg>`;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        visuals.EV3_LANDSCAPE_SVG = `<svg id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 146.25 120.31"><defs><linearGradient id="linear-gradient-background" x1="-809.89" y1="-16.33" x2="-809.89" y2="-16.88" gradientTransform="matrix(65.53 0 0 48.84 53145.53 916.09)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".52" stop-color="#6a6a6a"/><stop offset="1" stop-color="#6a6a6a"/></linearGradient><linearGradient id="linear-gradient" x1="-374.89" y1="432.9" x2="-374.89" y2="432.82" gradientTransform="matrix(110.73 0 0 -106.94 41567.45 46425.3)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f1f1f1"/><stop offset="1" stop-color="#7a7a7a"/></linearGradient><linearGradient id="linear-gradient-2" x1="-376" y1="450.74" x2="-376" y2="450.72" gradientTransform="matrix(100.11 0 0 -79.18 37697.19 35762.28)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a8aaa8"/><stop offset="1" stop-color="gray"/></linearGradient><linearGradient id="linear-gradient-3" x1="-376.21" y1="614.94" x2="-376.21" y2="614.75" gradientTransform="matrix(98.29 0 0 -23.36 37033.43 14529.9)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a8aaa8"/><stop offset="1" stop-color="#535453"/></linearGradient><linearGradient id="linear-gradient-black" x1="-382.07" y1="493.36" x2="-382.07" y2="494.25" gradientTransform="matrix(65.53 0 0 -48.84 25091.11 24228.69)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".52" stop-color="#6a6a6a"/><stop offset="1" stop-color="#6a6a6a"/></linearGradient><linearGradient id="linear-gradient-green" x2="145" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".52" stop-color="#8CE300"/><stop offset="1" stop-color="#6a6a6a"/></linearGradient><linearGradient id="linear-gradient-red" x2="145" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".52" stop-color="#D02E26"/><stop offset="1" stop-color="#6a6a6a"/></linearGradient><linearGradient id="linear-gradient-orange" x2="145" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".52" stop-color="#F8D039"/><stop offset="1" stop-color="#6a6a6a"/></linearGradient><linearGradient id="linear-gradient-5" x1="-743.87" y1="1256.85" x2="-743.87" y2="1257.21" gradientTransform="matrix(3.03 0 0 -6.22 2312.41 7891.56)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#757575"/><stop offset="1" stop-color="#393939"/></linearGradient></defs><g id="EV3"><g id="brick"><path id="ev3_body_2" data-name="ev3 body 2" d="M2.64 0h141a2.47 2.47 0 0 1 2.64 2.25v115.81a2.47 2.47 0 0 1-2.64 2.25h-141A2.47 2.47 0 0 1 0 118.06V2.25A2.47 2.47 0 0 1 2.64 0z" fill="#fff"/><path id="ev3_screenborder" data-name="ev3 screenborder" d="M8.47 1.54h129.31a6.58 6.58 0 0 1 6.58 6.58v72.67a6.6 6.6 0 0 1-6.58 6.6H8.47a6.6 6.6 0 0 1-6.58-6.6V8.12a6.58 6.58 0 0 1 6.58-6.58z" fill="#393939"/><path id="ev3_screen" data-name="ev3 screen" d="M19.06 5.07h106.8a4.6 4.6 0 0 1 4.69 4.52v68.25a4.61 4.61 0 0 1-4.61 4.62H19.06a4.61 4.61 0 0 1-4.61-4.62V9.68a4.6 4.6 0 0 1 4.61-4.61z" fill="#97b5a6"/></g><g id="buttons"><path id="btn_grey" data-name="btn grey" d="M68.9 119.14c-3.46-3.34-8.84-8.84-8.84-8.84v-1.13h-2.13a5.13 5.13 0 1 1-.35-10.25h2.47v-1.13l8.76-8.94h8.75c3.94 4 8.74 8.75 8.74 8.75v1.32h2a5.13 5.13 0 0 1 .35 10.25H86.3v1.13c-4.66 4.79-8.68 8.84-8.68 8.84z" fill="#6a6a6a"/><path id="btn_color" data-name="btn color" d="M68.9 119.14c-3.46-3.34-8.84-8.84-8.84-8.84v-1.13h-2.13a5.13 5.13 0 1 1-.35-10.25h2.47v-1.13l8.76-8.94h8.75c3.94 4 8.74 8.75 8.74 8.75v1.32h2a5.13 5.13 0 0 1 .35 10.25H86.3v1.13c-4.66 4.79-8.68 8.84-8.68 8.84z" fill="url(#linear-gradient-background)"/><path id="btn_left" data-name="btn left" d="M57.85 100.14h6.45v7.62h-6.45a3.81 3.81 0 0 1-3.8-3.81 3.81 3.81 0 0 1 3.8-3.81z" fill="#a8aaa8"/><path id="btn_right" data-name="btn right" d="M88.32 107.76h-6.44v-7.62h6.44a3.81 3.81 0 0 1 3.81 3.8 3.81 3.81 0 0 1-3.81 3.81z" fill="#a8aaa8"/><path id="btn_enter" data-name="btn enter" d="M69.37 100.14h7.44a.29.29 0 0 1 .29.28v7.06a.29.29 0 0 1-.29.28h-7.44a.29.29 0 0 1-.28-.28v-7.06a.29.29 0 0 1 .28-.28z" fill="#393939"/><path id="btn_up" data-name="btn up" d="M69.19 90.26l7.9-.09L83 96.28l-2.44 2.44v4.42h-2.25v-2.55a1.86 1.86 0 0 0-1.86-1.86h-6.87a1.54 1.54 0 0 0-1.6 1.46v3H65.7v-4.47l-2.44-2.49z" fill="#a8aaa8"/><path id="btn_down" data-name="btn down" d="M77.05 117.65l-7.85.06-5.94-6.1 2.48-2.43v-4.44H68v2.54a1.9 1.9 0 0 0 1.86 1.9h6.82a1.62 1.62 0 0 0 1.65-1.58v-2.86h2.27v4.44l2.4 2.43z" fill="#a8aaa8"/></g></g></svg>`;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        visuals.EV3_SVG = `<svg id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110.73 170.04"><defs><linearGradient id="linear-gradient" x1="-374.89" y1="432.9" x2="-374.89" y2="432.82" gradientTransform="matrix(110.73 0 0 -106.94 41567.45 46425.3)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f1f1f1"/><stop offset="1" stop-color="#7a7a7a"/></linearGradient><linearGradient id="linear-gradient-2" x1="-376" y1="450.74" x2="-376" y2="450.72" gradientTransform="matrix(100.11 0 0 -79.18 37697.19 35762.28)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a8aaa8"/><stop offset="1" stop-color="gray"/></linearGradient><linearGradient id="linear-gradient-3" x1="-376.21" y1="614.94" x2="-376.21" y2="614.75" gradientTransform="matrix(98.29 0 0 -23.36 37033.43 14529.9)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a8aaa8"/><stop offset="1" stop-color="#535453"/></linearGradient><linearGradient id="linear-gradient-black" x1="-382.07" y1="493.36" x2="-382.07" y2="494.25" gradientTransform="matrix(65.53 0 0 -48.84 25091.11 24228.69)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".52" stop-color="#6a6a6a"/><stop offset="1" stop-color="#6a6a6a"/></linearGradient><linearGradient id="linear-gradient-green" x2="145" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".52" stop-color="#8CE300"/><stop offset="1" stop-color="#6a6a6a"/></linearGradient><linearGradient id="linear-gradient-red" x2="145" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".52" stop-color="#D02E26"/><stop offset="1" stop-color="#6a6a6a"/></linearGradient><linearGradient id="linear-gradient-orange" x2="145" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".52" stop-color="#F8D039"/><stop offset="1" stop-color="#6a6a6a"/></linearGradient><linearGradient id="linear-gradient-5" x1="-743.87" y1="1256.85" x2="-743.87" y2="1257.21" gradientTransform="matrix(3.03 0 0 -6.22 2312.41 7891.56)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#757575"/><stop offset="1" stop-color="#393939"/></linearGradient><clipPath id="clip-path"><path fill="none" d="M86.48 149.58h12.38v12.38H86.48z"/></clipPath></defs><g id="EV3"><g id="brick"><path id="ev3_body_2" data-name="ev3 body 2" d="M2 31.7h106.76a2 2 0 0 1 2 2v103a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-103a2 2 0 0 1 2-2z" fill="url(#linear-gradient)"/><path id="ev3_body_1" data-name="ev3 body 1" d="M8.19 127.57h94.35a2 2 0 0 1 2 2v38.53a2 2 0 0 1-2 2H8.19a2 2 0 0 1-2-2v-38.56a2 2 0 0 1 2-2z" fill="#f1f1f1"/><path id="ev3_screen_grey" data-name="ev3 screen grey" d="M7.28 0h96.17a2 2 0 0 1 2 2v75.21a2 2 0 0 1-2 2H7.28a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2z" fill="url(#linear-gradient-2)"/><path id="ev3_screenborder" data-name="ev3 screenborder" d="M18.2 10.47h74.48a3.79 3.79 0 0 1 3.79 3.79v41.86a3.8 3.8 0 0 1-3.79 3.8H18.2a3.8 3.8 0 0 1-3.79-3.8V14.26a3.79 3.79 0 0 1 3.79-3.79z" fill="#393939"/><path id="ev3_screen" data-name="ev3 screen" d="M24 12.44h63.22A2.73 2.73 0 0 1 90 15.17v40.35a2.73 2.73 0 0 1-2.73 2.73H24a2.73 2.73 0 0 1-2.73-2.73V15.17A2.73 2.73 0 0 1 24 12.44z" fill="#97b5a6"/><path id="ev3_grey_buttom" data-name="ev3 grey buttom" d="M6.22 146.68h98.29v21.39a2 2 0 0 1-2 2H8.19a2 2 0 0 1-2-2z" fill="url(#linear-gradient-3)"/></g><g id="buttons"><path id="btn_grey" data-name="btn grey" d="M48.69 133.94c-5.58-5.39-14.26-14.26-14.26-14.26v-1.82H31a8.27 8.27 0 1 1 0-16.53h3.41V99.5l14.13-14.41h14.11C69 91.61 76.75 99.2 76.75 99.2v2.13H80a8.27 8.27 0 1 1 0 16.53h-3.25v1.82c-7.51 7.73-14 14.26-14 14.26z" fill="#6a6a6a"/><path id="btn_color" data-name="btn color" d="M48.69 133.94c-5.58-5.39-14.26-14.26-14.26-14.26v-1.82H31a8.27 8.27 0 1 1 0-16.53h3.41V99.5l14.13-14.41h14.11C69 91.61 76.75 99.2 76.75 99.2v2.13H80a8.27 8.27 0 1 1 0 16.53h-3.25v1.82c-7.51 7.73-14 14.26-14 14.26z" fill="url(#linear-gradient-black)"/><path id="btn_left" data-name="btn left" d="M30.87 103.3h10.39v12.28H30.87a6.14 6.14 0 0 1-6.14-6.14 6.14 6.14 0 0 1 6.14-6.14z" fill="#a8aaa8"/><path id="btn_right" data-name="btn right" d="M80 115.58H69.62V103.3H80a6.14 6.14 0 0 1 6.15 6.14 6.14 6.14 0 0 1-6.15 6.14z" fill="#a8aaa8"/><path id="btn_enter" data-name="btn enter" d="M49.45 103.3h12a.46.46 0 0 1 .46.45v11.38a.46.46 0 0 1-.46.45h-12a.46.46 0 0 1-.46-.45v-11.38a.46.46 0 0 1 .46-.45z" fill="#393939"/><path id="btn_up" data-name="btn up" d="M49.15 87.37l12.74-.15 9.55 9.86L67.5 101v7.13h-3.64v-4.1a3 3 0 0 0-3-3H49.78a2.47 2.47 0 0 0-2.58 2.35v4.77h-3.67V101l-3.94-4z" fill="#a8aaa8"/><path id="btn_down" data-name="btn down" d="M61.83 131.54l-12.66.1-9.58-9.85 4-3.91v-7.17h3.6v4.11a3.06 3.06 0 0 0 3 3.06c3 .05 11 0 11 0a2.6 2.6 0 0 0 2.65-2.55v-4.62h3.67v7.17l3.91 3.91z" fill="#a8aaa8"/><path id="btn_part_4" data-name="btn part 4" fill="#393939" d="M54 59.76h3.03v13.8H54z"/><path id="btn_part_3" data-name="btn part 3" fill="#9a9a9a" d="M54 72.96h3.03v6.07H54z"/><path id="btn_part_2" data-name="btn part 2" fill="url(#linear-gradient-5)" d="M54 72.96h3.03v6.22H54z"/><path id="btn_part_1" data-name="btn part 1" fill="gray" d="M54 79.18h3.03v5.92H54z"/><path id="btn_back" data-name="btn back" d="M13.2 79.18h23.66v5.71c-2.62 2.64-6 6-6 6H15.17a2 2 0 0 1-2-2z" fill="#a8aaa8"/></g><g id="LEGO_logo" data-name="LEGO logo"><path id="logo_white_bg" data-name="logo white bg" fill="#fff" d="M86.56 149.66h12.21v12.21H86.56z"/><g id="lego"><g clip-path="url(#clip-path)"><g id="logo_part_5" data-name="logo part 5"><path id="Path_18" data-name="Path 18" d="M86.56 161.87h12.21v-12.21H86.56zM98 154.73a4.76 4.76 0 0 1-.24 1.18c-.43 1.27-.91 2.07-2.07 2.07a1.12 1.12 0 0 1-1.16-.7v-.15l-.09.11a1.86 1.86 0 0 1-1.46.72 1.29 1.29 0 0 1-1-.43l-.07-.09-.06.06a1.6 1.6 0 0 1-1.16.42 1.32 1.32 0 0 1-1-.37h-.09l-.07.07a1.55 1.55 0 0 1-1.11.37.87.87 0 0 1-.95-.79.37.37 0 0 1 0-.11 8.15 8.15 0 0 1 1.09-3.1 1 1 0 0 1 .92-.52.78.78 0 0 1 .57.17c.11.11.11.2.13.42v.28l.16-.24a1.6 1.6 0 0 1 1.52-.65 1 1 0 0 1 .9.37v.09l.06-.07a1.8 1.8 0 0 1 1.2-.39 1.53 1.53 0 0 1 1.12.37.69.69 0 0 1 .13.2l.07.11.08-.11a1.59 1.59 0 0 1 1.31-.57 1.27 1.27 0 0 1 1 .35 1.37 1.37 0 0 1 .26 1" fill="#ffed00"/></g></g><g clip-path="url(#clip-path)"><g id="logo_part_4" data-name="logo part 4"><path id="Path_19" data-name="Path 19" d="M86.56 161.87h12.21v-12.21H86.56zm11.75-6.66a6.73 6.73 0 0 1-.52 1.59 2.28 2.28 0 0 1-2.1 1.55 1.67 1.67 0 0 1-1.36-.54 2.18 2.18 0 0 1-1.48.54 1.73 1.73 0 0 1-1.09-.35 2.12 2.12 0 0 1-1.22.35 1.8 1.8 0 0 1-1-.3 2.19 2.19 0 0 1-1.18.3 1.28 1.28 0 0 1-1.36-1.21 8.26 8.26 0 0 1 1.18-3.34 1.37 1.37 0 0 1 1.22-.8c.59 0 .79.17.9.37a2.24 2.24 0 0 1 1.46-.4 1.51 1.51 0 0 1 1 .33A2.4 2.4 0 0 1 94 153a1.74 1.74 0 0 1 1.36.45 2 2 0 0 1 1.33-.43 1.53 1.53 0 0 1 1.37.61 1.79 1.79 0 0 1 .29 1.55" fill="#d42715"/></g></g><g clip-path="url(#clip-path)"><g id="logo_part_3" data-name="logo part 3"><path id="Path_20" data-name="Path 20" d="M86.48 162h12.38v-12.42H86.48zm12.2-.18h-12v-12h12z" fill="#171714"/></g></g><g clip-path="url(#clip-path)"><g id="logo_part_2" data-name="logo part 2"><path id="Path_21" data-name="Path 21" d="M98.25 153.29v-.09h.06s.07 0 .07.05 0 0-.07 0zm.2.17v-.06c0-.05 0-.07-.06-.07a.09.09 0 0 0 .08-.09.07.07 0 0 0-.07-.08h-.17v.3h.07v-.13.07zm-.16-.39a.24.24 0 0 1 0 .48.24.24 0 0 1-.24-.24.26.26 0 0 1 .24-.24m0-.07a.31.31 0 0 0 0 .62.31.31 0 0 0 .31-.31.32.32 0 0 0-.31-.31" fill="#171714"/></g></g><g clip-path="url(#clip-path)"><g id="logo_part_1" data-name="logo part 1"><path id="Path_22" data-name="Path 22" d="M96.7 153.33a1.73 1.73 0 0 0-1.38.61.66.66 0 0 0-.15-.22 1.47 1.47 0 0 0-1.16-.41 1.87 1.87 0 0 0-1.25.41 1.1 1.1 0 0 0-1-.41 1.7 1.7 0 0 0-1.6.7.52.52 0 0 0-.15-.46.87.87 0 0 0-.63-.2 1.1 1.1 0 0 0-1 .57 8.73 8.73 0 0 0-1.13 3.17 1 1 0 0 0 1 1h.08a1.53 1.53 0 0 0 1.18-.39 1.35 1.35 0 0 0 1 .39 1.61 1.61 0 0 0 1.23-.46 1.36 1.36 0 0 0 1.09.46 1.92 1.92 0 0 0 1.53-.77 1.2 1.2 0 0 0 1.24.75c1.2 0 1.73-.83 2.16-2.12a4.54 4.54 0 0 0 .27-1.2 1.21 1.21 0 0 0-1-1.37 1.29 1.29 0 0 0-.34 0m-8 3.28c.62-.11.79.11.77.33-.07.61-.63.76-1.12.74a.62.62 0 0 1-.69-.55 8.47 8.47 0 0 1 1.07-3 .72.72 0 0 1 .68-.39c.31 0 .37.15.37.33a14.2 14.2 0 0 1-1.07 2.55m2-.57c0 .11-.11.35-.17.59a3.1 3.1 0 0 1 .61-.09c.31 0 .48.14.48.38 0 .59-.66.76-1.11.76a.85.85 0 0 1-.94-.75v-.08a6 6 0 0 1 .67-2.27 1.36 1.36 0 0 1 1.53-.9c.31 0 .68.13.68.44s-.35.56-.68.59h-.5a3.58 3.58 0 0 0-.24.48c.64-.09.9 0 .79.41s-.59.52-1.12.44m3.13-1.55a.46.46 0 0 0-.37.21 6.33 6.33 0 0 0-.64 1.73c0 .28.09.35.22.35s.46-.24.55-.61c0 0-.42 0-.31-.37s.33-.44.68-.46c.7 0 .63.48.57.76a1.81 1.81 0 0 1-1.7 1.6.9.9 0 0 1-1-.79v-.18a5 5 0 0 1 .4-1.55c.37-.87.76-1.48 1.77-1.48.59 0 1.07.22 1 .76a.67.67 0 0 1-.64.68c-.11 0-.52 0-.39-.42 0-.13 0-.24-.15-.24m3.75.75a7.06 7.06 0 0 1-.59 1.61 1.41 1.41 0 0 1-1.37.86.82.82 0 0 1-.94-.86 5.11 5.11 0 0 1 .39-1.63c.31-.83.63-1.51 1.66-1.49s.94 1.05.85 1.51m-.85-.52a9.84 9.84 0 0 1-.63 1.85.33.33 0 0 1-.31.22c-.13 0-.17-.09-.2-.2a7.75 7.75 0 0 1 .7-1.94c.09-.13.18-.16.26-.13s.18.11.18.2" fill="#171714"/></g></g></g></g><g id="EV3_logo" data-name="EV3 logo" fill="#f1f1f1"><path id="ev3_3" data-name="ev3 3" d="M36 155a.18.18 0 0 1 .2.16v.84a.16.16 0 0 1-.17.14H34a.36.36 0 0 0-.38.33v1.14a.34.34 0 0 0 .38.3h2c.19 0 .17.14.17.14v.82c0 .08-.06.14-.17.14h-3.43a.2.2 0 0 1-.2-.19v-.05a.38.38 0 0 0-.38-.38h-1.12a.38.38 0 0 0-.38.38v1.64a.37.37 0 0 0 .38.33h6.75a.36.36 0 0 0 .39-.3v-6.89a.36.36 0 0 0-.39-.3H30.9a.34.34 0 0 0-.38.3v1.67a.38.38 0 0 0 .35.38H32a.36.36 0 0 0 .35-.36v-.05a.17.17 0 0 1 .16-.19H36z"/><path id="ev3_v" data-name="ev3 v" d="M29.29 153.2H27.7c-.24 0-.33.17-.44.38L25.32 158a.27.27 0 0 1-.19.11.23.23 0 0 1-.19-.14L23 153.58c-.11-.21-.22-.38-.46-.38h-1.62c-.35 0-.41.19-.3.41l3.2 6.73c.17.32.28.38.58.38h1.42a.55.55 0 0 0 .57-.38l3.22-6.73c.11-.22 0-.41-.32-.41"/><path id="ev3_e" data-name="ev3 e" d="M19.39 156.1a.34.34 0 0 1 .38.3v1.17a.33.33 0 0 1-.38.3h-5.05c-.11 0-.2.06-.2.14v.82c0 .08.09.14.2.14h5.05a.33.33 0 0 1 .38.3v1.15a.33.33 0 0 1-.35.3h-6.75a.35.35 0 0 1-.38-.3v-6.89a.34.34 0 0 1 .38-.3h6.75a.31.31 0 0 1 .35.28v1.17a.31.31 0 0 1-.33.3h-5.08c-.11 0-.22 0-.22.13v.89c0 .08.09.14.19.14z"/></g></g></svg>`;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    pxsim.GYRO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 37 62.5"><defs><clipPath id="clip-path" transform="translate(-11.5 1.52)"><path d="M21.71 61a8.91 8.91 0 0 1-2-.46h-4.22a2 2 0 0 1-2-2V54h-.76a.76.76 0 0 1-.76-.76V7a.76.76 0 0 1 .76-.76h.76V2a2 2 0 0 1 2-2h12.65v.61h3.42V0h12.75a2 2 0 0 1 2 2v4.22h.91A.76.76 0 0 1 48 7v46.24a.76.76 0 0 1-.76.76h-.91v4.55a2 2 0 0 1-2 2h-4.16c-.18.3-1.91.46-2.23.46z" fill="none"/></clipPath><linearGradient id="linear-gradient" x1="-438.91" y1="1403.05" x2="-438.91" y2="1402.05" gradientTransform="matrix(32.76 0 0 -5.01 14410.48 7079.21)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3e3e3e"/></linearGradient><linearGradient id="linear-gradient-2" x1="-468.07" y1="2985.3" x2="-468.07" y2="2984.3" gradientTransform="matrix(20.61 0 0 -2.03 9674.72 6104.84)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="gray"/></linearGradient></defs><g style="isolation:isolate"><g id="svg5788"><g id="gyro"><g clip-path="url(#clip-path)" id="gyro_total" data-name="gyro total"><g id="gyro_mask_total" data-name="gyro mask total"><g id="gyro_box" data-name="gyro box"><path id="gyro_sides" data-name="gyro sides" d="M12.76 6.22h34.43A.76.76 0 0 1 48 7v46.24a.76.76 0 0 1-.76.76H12.76a.76.76 0 0 1-.76-.76V7a.76.76 0 0 1 .76-.78z" transform="translate(-11.5 1.52)" fill="#a8aaa8"/><path id="gyro_grey_behind" data-name="gyro grey behind" fill="#9a9a9a" d="M15.52 2.13h5.76V17.9h-5.76z"/><image width="37" height="51" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACYAAAA0CAYAAADmI0o+AAAACXBIWXMAAAsSAAALEgHS3X78AAABDklEQVRYR+2ZwU3DQBBF36DcSBHcU0DKohZqoKZwJmkh5jwcNg62iRHfHkEO/0mWbXn99TyytKudyEzukU1/ERFb4AnYzo6epwPeM7OrytkARETQwp6BHRDz734jgQPwEhFv1OQcrhWjfeEO2KMHwleFSnKGYtCC+kNhOn51zsNPo/4Ti6lYTMViKhZTsZhKpdjS+fEm00l8Kf2Kgst5yVpsRIXYcC33ATxe7ldVrkIMxhWDlVJQJwYFMkMqf/5SLKZiMRWLqVhMxWIqFlOxmIrFVCymYjEVi6lYTMViKvcmdm2eTjdVcvjwjzkDJ1rPciTW0fqFULxz80uOwCtwzMyMvvW8sjNbQUeTOgN8AqpBM7JNqq/cAAAAAElFTkSuQmCC" style="mix-blend-mode:multiply" opacity=".3"/><path id="gyro_grey_large-2" data-name="gyro grey large-2" d="M15.49 0h12.66v16l3.42-.26V0h12.74a2 2 0 0 1 2 2v43.81a2 2 0 0 1-2 2H15.49a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2z" transform="translate(-11.5 1.52)" fill="#a8aaa8"/><g id="gyro_white" data-name="gyro white"><g id="gyro_white-2" data-name="gyro white-2"><path id="gyro_white_2" data-name="gyro white 2" d="M14.73 29.58h30.34a1.21 1.21 0 0 1 1.21 1.21v27.76a2 2 0 0 1-2 2H15.49a2 2 0 0 1-2-2V30.79a1.21 1.21 0 0 1 1.24-1.21z" transform="translate(-11.5 1.52)" fill="#f1f1f1"/><path id="gyro_white_1" data-name="gyro white 1" d="M13.52 55.52h32.76v3a2 2 0 0 1-2 2H15.49a2 2 0 0 1-2-2z" transform="translate(-11.5 1.52)" style="isolation:isolate" opacity=".6" fill="url(#linear-gradient)"/></g><g id="gyro_white_small" data-name="gyro white small"><path id="gyro_white_small_path" d="M37.94 60.85H21.71a7.84 7.84 0 0 1-1.26-.24 3.14 3.14 0 0 1-1-.38l1.25-1a1.8 1.8 0 0 1 1.05-.36h16.19a1 1 0 0 1 .6.33l.16.15 1.3 1.14a2.47 2.47 0 0 1-.93.25 11.33 11.33 0 0 1-1.13.11z" transform="translate(-11.5 1.52)" fill="url(#linear-gradient-2)"/><path d="M37.94 60.73a9 9 0 0 0 1.85-.27l-1.17-1.06-.17-.14c-.18-.17-.34-.31-.51-.31H21.71a1.68 1.68 0 0 0-1 .34l-1.11.93a8.7 8.7 0 0 0 2.08.51h16.26m0 .25H21.71c-.34 0-2.46-.44-2.46-.78l1.33-1.1a1.88 1.88 0 0 1 1.13-.4h16.23c.33 0 .57.29.84.51l1.4 1.26c0 .34-1.91.53-2.24.53z" transform="translate(-11.5 1.52)" fill="#9a9a9a"/></g></g><g id="gyro_red_elements" data-name="gyro red elements" fill="#d42715"><circle id="gyro_reddot" data-name="gyro reddot" cx="18.4" cy="18.97" r="3.03"/><path id="gyro_arrow_2" data-name="gyro arrow 2" d="M21.92 23.36s-3.9-5.13-.76-10.77a9.59 9.59 0 0 0 .91.45c.65.37.74-.3.61-.75l-1.21-3.8-3.8 1.07a1.2 1.2 0 0 0-.45.15c-.2.12-.37.4 0 .61l1.06.6s-4.53 6.65 1.06 14.26c1.6-1.18 2.58-1.82 2.58-1.82z" transform="translate(-11.5 1.52)"/><path id="gyro_arrow1" data-name="gyro arrow1" d="M37.84 23.36s3.9-5.13.76-10.77a9.59 9.59 0 0 1-.91.45c-.64.37-.74-.3-.6-.75l1.21-3.8 3.79 1.07a1.31 1.31 0 0 1 .46.15c.2.12.36.4 0 .61l-1.07.6s4.52 6.65-1.06 14.26c-1.59-1.18-2.58-1.82-2.58-1.82z" transform="translate(-11.5 1.52)"/></g></g></g></g></g></g></g></svg>`;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    pxsim.INFRARED_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="83" height="34.663" viewBox="0 0 21.96 9.171" id="svg9433"><defs id="defs9427"><clipPath id="clipPath9203"><path d="M0 1145.871h1366V0H0z" id="path9201"/></clipPath><clipPath id="clipPath9215"><path d="M737.191 1004.92h12.59v-18.959h-12.59z" id="path9213"/></clipPath><clipPath id="clipPath9233"><path d="M741.135 1011.29h5.158v-5.16h-5.158z" id="path9231"/></clipPath><linearGradient x2="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(-3.61054) rotate(-42.51 -461.754 125.99)" id="linearGradient9243"><stop offset="0" id="stop9239" stop-color="#f2f2f2"/><stop offset="1" id="stop9241" stop-color="#7a7a7a"/></linearGradient></defs><g id="layer1" transform="translate(0 -287.829)"><g id="g10128" transform="translate(-62.25 173.06) scale(.74516)"><path id="path9195" d="M92.414 162.955h13.539v2.515H92.414z" fill="#1f1f1f" stroke-width=".353"/><g id="g9197" transform="matrix(.35278 0 0 -.35278 -164.065 511.69)"><g clip-path="url(#clipPath9203)" id="g9199"><g transform="translate(719.444 1013.871)" id="g9205"><path id="path9207" d="M0 0h48.387c9.634.073 17.503-7.678 17.575-17.312.073-9.633-7.678-17.502-17.312-17.575a11.528 11.528 0 0 0-.263 0h-5.716l-7.482 6.977H13.803l-6.827-6.977H0c-9.634-.073-17.503 7.678-17.576 17.311C-17.648-7.942-9.898-.073-.265 0H0"/></g><g id="g9209"><g id="g9221"><g id="g9219" clip-path="url(#clipPath9215)" opacity=".058"><path id="path9217" d="M737.191 1004.922h12.59v-18.961h-12.59z" fill="#fff"/></g></g></g><g transform="translate(728.09 1013.871)" id="g9223"><path id="path9225" d="M0 0h31.101v-1.288L21.7-10.315H9.101L0-1.288z" fill="#1f1f1f"/></g><g id="g9227"><g id="g9257"><g id="g9255" clip-path="url(#clipPath9233)" opacity=".261"><g id="g9253"><g id="g9251"><g id="g9249"><g id="g9247"><path id="path9245" d="M743.714 1011.292a2.578 2.578 0 1 0 0-5.158 2.58 2.58 0 0 0 0 5.158" fill="url(#linearGradient9243)"/></g></g></g></g></g></g></g><g transform="translate(709.889 997.793)" id="g9259"><path id="path9261" d="M0 0h14.106l2.275-2.427h-4.248L10.616-.759H0z" fill="#d52715"/></g><g transform="translate(777.54 997.793)" id="g9263"><path id="path9265" d="M0 0h-14.106l-2.275-2.427h4.246l1.518 1.668H.001z" fill="#d52715"/></g></g></g></g></g></svg>`;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    pxsim.LARGE_MOTOR_SVG = `<?xml version="1.0" encoding="UTF-8"?> <svg width="82px" height="156px" viewBox="0 0 82 156" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"> <title>Large Motor</title> <desc>Created with Sketch.</desc> <defs></defs> <g id="Artboard" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" transform="translate(-66.000000, -54.000000)"> <g id="Large-Motor" transform="translate(66.000000, 54.000000)"> <path d="M39.98,155.52 L13.67,155.52 C13.3386292,155.52 13.07,155.251371 13.07,154.92 L13.07,149.62 C13.07,149.288629 13.3386292,149.02 13.67,149.02 L39.98,149.02 C40.3113708,149.02 40.58,149.288629 40.58,149.62 L40.58,154.9 C40.5854219,155.062566 40.5246096,155.220368 40.4114947,155.337253 C40.2983799,155.454138 40.1426565,155.52009 39.98,155.52 Z" id="LM_back2" fill="#A8AAA8" fill-rule="nonzero"></path> <g id="Group" transform="translate(9.000000, 136.000000)"> <image id="Bitmap" opacity="0.3" style="mix-blend-mode: multiply;" x="0" y="0" width="36" height="20" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACUAAAAVCAYAAADB5CeuAAAAAXNSR0IArs4c6QAAAMRJREFUSA3tlrERwjAMRW2OEmYgPQMwFrMwAytBT1iB9OY/x05J1IAopLtv2Y5yevfPhXIpJWVF+oMQSwEDmJ00tKzkFpM6P8Q1bbUZpLN0lLwcw6G7dJFuQOEUQCfJE0rtK0sCigCmq144LIshG4fmqy0DatWiVhBOhVNWB6x18abCKasD1rr+puocY/3pS3ULA1DMMU/pJfHBQ/SGAZY6JYzKVw6Kw5x+vnYGcsptHN5rDxCzlUfg0CgWHJuhPCg+9XwDDy9ID0K8XgsAAAAASUVORK5CYII="></image> <path d="M33.84,18.07 L2.51,18.07 C2.17862915,18.07 1.91,17.8013708 1.91,17.47 L1.91,2.77 C1.91,2.43862915 2.17862915,2.17 2.51,2.17 L33.84,2.17 C34.1713708,2.17 34.44,2.43862915 34.44,2.77 L34.44,17.47 C34.44,17.8013708 34.1713708,18.07 33.84,18.07 Z" id="LM_back1-2" fill="#A8AAA8" fill-rule="nonzero"></path> </g> <g id="LM_rightside" transform="translate(22.000000, 37.000000)" fill-rule="nonzero"> <path d="M12.06,34.51 L6.45,34.51 C4.99937339,34.5153259 3.60647912,33.9421088 2.57978624,32.9172929 C1.55309337,31.892477 0.977328505,30.5006339 0.98,29.05 L0.98,6.15 C0.977339027,4.70110385 1.55173283,3.31078487 2.57625885,2.28625885 C3.60078487,1.26173283 4.99110385,0.687339027 6.44,0.69 L12.05,0.69 C15.0654747,0.69 17.51,3.13452527 17.51,6.15 L17.51,29.05 C17.5126553,30.4971617 16.939633,31.8859609 15.9172718,32.910198 C14.8949106,33.9344351 13.5071641,34.5100024 12.06,34.51 Z" id="LM_rightside5" fill="#A8AAA8"></path> <circle id="LM_rightside4" fill="#FFFFFF" cx="6.3" cy="29.21" r="3.79"></circle> <circle id="LM_rightside3" fill="#FFFFFF" cx="6.3" cy="6" r="3.79"></circle> <path d="M3.38,24.59 C4.07351535,24.1313154 4.88857129,23.8909784 5.72,23.9 C6.76862292,23.8298668 7.81405119,24.0772848 8.72,24.61 C9.97,25.54 9.95,24.51 9.95,24.51 L9.95,22.71 C9.95,22.26 9.39,21.86 8.72,22.25 L7.72,22.83 C7.72,22.83 7.36,23.02 7.36,22.5 L7.36,19.9 C7.36,19.9 7.36,19.11 8.09,19.13 C8.82,19.15 9.47,19.13 9.47,19.13 C9.47,19.13 9.76,18.88 9.76,17.74 C9.76,16.6 9.47,16.42 9.47,16.42 L8.08,16.42 C8.08,16.42 7.35,16.42 7.35,15.77 L7.35,14.47 C7.35,14.47 7.12,14.11 6.18,14.17 C5.6978322,14.1741563 5.22153417,14.2762201 4.78,14.47 L4.78,15.77 C4.77453579,16.1305967 4.48063814,16.4200414 4.12,16.42 C3.49,16.42 2.86,16.42 2.86,16.42 C2.86,16.42 2.61,16.61 2.57,17.74 C2.53,18.87 2.86,19.13 2.86,19.13 L4.12,19.13 C4.12,19.13 4.92,19.18 4.94,19.9 C4.96,20.62 4.94,22.52 4.94,22.52 C4.94,22.52 4.94,23.03 4.6,22.85 L3.39,22.27 C3.39,22.27 2.56,21.86 2.57,22.73 C2.58,23.6 2.57,24.53 2.57,24.53 C2.57,24.53 2.65,25.02 3.38,24.59 Z" id="LM_rightside2" fill="#FFFFFF"></path> <path d="M10.23,12.79 C10.1913976,13.0147775 10.0630557,13.2141964 9.87446015,13.3424414 C9.68586455,13.4706864 9.453229,13.5167322 9.23,13.47 C9.14591061,13.4523039 9.06499079,13.421959 8.99,13.38 C8.1099436,12.9124008 7.1357966,12.6492102 6.14,12.61 C5.162003,12.5962776 4.20061308,12.8635231 3.37,13.38 C2.54,13.78 2.3,12.79 2.3,12.79 L2.3,11.03 C2.33192589,10.6400455 2.66941985,10.3469587 3.06,10.37 C3.16998614,10.3773249 3.27646607,10.4116733 3.37,10.47 C4.20732336,10.980005 5.16044012,11.2690368 6.14,11.31 C7.13850164,11.2335413 8.10964397,10.9473099 8.99,10.47 C8.99,10.47 10.17,10.23 10.19,11.03 C10.21,11.83 10.23,12.79 10.23,12.79 Z" id="LM_rightside1" fill="#FFFFFF"></path> </g> <g id="Group" transform="translate(32.000000, 12.000000)"> <image id="Bitmap" opacity="0.3" style="mix-blend-mode: multiply;" x="0" y="0" width="36" height="76" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACUAAABNCAYAAAAhOa00AAAAAXNSR0IArs4c6QAAAnlJREFUaAXtmsFRwzAQRROGI6EEwhmGEqABTtyhACqiAC4cOVBBaAEKCB0AuYf/hdbjBMcrbYTlw+7MZp3IWr98OZIn2ul6vZ7k2BTG89Evr2PGRaY5ucEzQ+55zL9EXP0HXDJUBLoCyG2EekZ8hy8B9h0/KxKSoFpA97jqJZxDSKUI9QhflAQ7RMJe2wKiUhxC2jn8BH7ENzivGFgvVA9Q4MDLMZygwUqB7YRSgISDkcoVBeuEygASuLJgnBLaHr/5NeIL/AvO+SjVP3HuE/wCHn5E7dypxwfo3JhBoaZvPKBiZ9F5bDOhR28msSrUVpLqUmXmmkn+nBiGjp1jEsuQtYHkeC8wsBQH2huMv745/A7Omdp+H6DzljGXaaogFGdkzswlgZAumAlM5qnwOCKZCsdsMIEqzPEnXRbYUFCkTAYbEioZbGioJLAaUCpYLahesJpQO8FqQwkYV5MVnM/9bxuPLjyjknG64KoSnvfHAkUtmlVlTFAEC+ZQooQWXSlNIWl3pUQJLbpSmkLS7kqJElp0pTSFpN2VEiW06EppCkm7KyVKaNGV0hSSdldKlNCiK6UpJO2ulCihRVdKU0jaXSlRQouulKaQtI9JKW7JBRsLFCtAPuD8M3YyBigCvcJZCcJ/h6tDEWgBf2DEPnOomampVCcQ4KoptROoFlQvUA0oFWhoqCSgIaGSgYaCygIaAiobiFCy3yelIPyM1uwo/b41vZqAeCVCcb1hwR+NMNxzY6lJ2HtDtBiBuHRszNSpiQTiFB0EgkA3cEarcQ0zVzWGajAUc7WHq4RSYetV1rLcb9ZZ57kFmZsznA8g3qcm64QyZSrY6Qey39wRVmjftAAAAABJRU5ErkJggg=="></image> <path d="M33.89,60.6 L20.48,73.53 L1.91,72.9 L1.74,13.9 C1.74,13.06 1.9,13.06 2.2,12.77 L12.62,2.67 L12.83,2.48 C13.42,2.08 14.83,2.59 14.83,3.43 L34.27,24.15 L34.27,59.9 C34.28,60.34 34.14,60.33 33.89,60.6 Z" id="LM_level4-2" fill="#A8AAA8" fill-rule="nonzero"></path> </g> <g id="Group" transform="translate(32.000000, 69.000000)"> <image id="Bitmap" opacity="0.3" style="mix-blend-mode: multiply;" x="0" y="0" width="25" height="27" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAcCAYAAAB/E6/TAAAAAXNSR0IArs4c6QAAAZhJREFUSA3tlj1SwzAQRnEmJanogYoChiOQC1BxAA7AcTgDDQfgBLlDekxNQ5LefE/WeizHGa9l07Ezny3L2n36W9lFVVVnXStk3Trvs+IdB5Rz0a0XY6X6K+ncG7zV7qByqZj7Vl0oJqAIWevNswRsrJVyeJM2XdjSIrUgL6p7kBjZWLuVQ5gJxUthcepYk3vpXfqRmOdc7eT7IT1KK+IjGxG9pzcoZyRyawx/ZiSsl0a2FahaxCnjBetyLWXvOPmaAbuUmg210AOLDgTY1NEoRGNJhwFBhT4npKFZARCW0Ouqea8GmjdqT7R/UM+k+KosYe0U8HhlbRxAZPA2EoaCkArkHfehtjFkfQP0Kb1KTRarfMqAPEl3EmV37i11DB04j+TkMdohQJwmfFJcsLBGHHpy8Ng+dupLjZlyzAWzzVC7OK6xUzsBN63mg7DRIAsuIKNzw7JBAMfAJoFOwPjcHO3gyaAeGJuEL3XyJzQLqAMrI+imDUt+t3CYatognBhM3YX0rXUMaTA7yDoKMKZCqPozkAHt/gsh4I9CsIZ80gAAAABJRU5ErkJggg=="></image> <path d="M22.9800421,24.9 L22.98,7.6 C22.9824406,7.20649401 22.8788083,6.81960003 22.68,6.48 C22.4,6.21 19.16,2.86 19.16,2.86 C18.8448174,2.57277854 18.4252272,2.42809227 18,2.46 C17.25,2.46 6.38,2.46 6.38,2.46 L1.98,7.16 L1.98,15.16 L12.64,15.73 L22.9800421,24.9 Z" id="LM_level3-2" fill="#A8AAA8" fill-rule="nonzero"></path> </g> <g id="LM_leftside" transform="translate(49.000000, 94.000000)" fill-rule="nonzero"> <path d="M12.06,34.54 L6.45,34.54 C4.99937339,34.5453259 3.60647912,33.9721088 2.57978624,32.9472929 C1.55309337,31.922477 0.977328505,30.5306339 0.98,29.08 L0.98,6.18 C0.98,3.16452527 3.42452527,0.72 6.44,0.72 L12.05,0.72 C15.0631921,0.725503561 17.5044964,3.16680786 17.51,6.18 L17.51,29.08 C17.5126553,30.5271617 16.939633,31.9159609 15.9172718,32.940198 C14.8949106,33.9644351 13.5071641,34.5400024 12.06,34.54 Z" id="LM_leftside5" fill="#A8AAA8"></path> <circle id="LM_leftside4" fill="#FFFFFF" cx="12.67" cy="29.24" r="3.79"></circle> <circle id="LM_leftside3" fill="#FFFFFF" cx="12.67" cy="6.03" r="3.79"></circle> <path d="M9.75,24.62 C10.4421225,24.1572205 11.2574415,23.9133217 12.09,23.92 C13.1380484,23.8411302 14.1850856,24.0854388 15.09,24.62 C16.34,25.55 16.32,24.52 16.32,24.52 L16.32,22.72 C16.32,22.27 15.76,21.88 15.09,22.26 L14.09,22.84 C14.09,22.84 13.73,23.03 13.73,22.51 L13.73,19.9 C13.73,19.9 13.73,19.11 14.46,19.13 C15.19,19.15 15.84,19.13 15.84,19.13 C15.84,19.13 16.13,18.88 16.13,17.75 C16.13,16.62 15.84,16.42 15.84,16.42 L14.45,16.42 C14.45,16.42 13.72,16.42 13.72,15.78 L13.72,14.48 C13.72,14.48 13.49,14.12 12.55,14.17 C12.0671703,14.1775857 11.5908982,14.283046 11.15,14.48 L11.15,15.78 C11.1391868,16.1366743 10.8468382,16.4201639 10.49,16.42 L9.23,16.42 C9.23,16.42 8.98,16.62 8.94,17.75 C8.9,18.88 9.23,19.13 9.23,19.13 L10.49,19.13 C10.49,19.13 11.29,19.13 11.31,19.9 C11.33,20.67 11.31,22.52 11.31,22.52 C11.31,22.52 11.31,23.03 10.97,22.85 L9.76,22.27 C9.76,22.27 8.93,21.87 8.94,22.73 C8.95,23.59 8.94,24.53 8.94,24.53 C8.94,24.53 8.98,25.06 9.75,24.62 Z" id="LM_leftside2" fill="#FFFFFF"></path> <path d="M16.6,12.82 C16.5640845,13.0461448 16.4363396,13.2474057 16.2469908,13.3761629 C16.057642,13.5049201 15.8235128,13.5497335 15.6,13.5 C15.5157002,13.4885804 15.4342916,13.4614442 15.36,13.42 C14.4821686,12.9467916 13.506699,12.6832437 12.51,12.65 C11.5311949,12.6299456 10.5680375,12.8976825 9.74,13.42 C8.91,13.82 8.67,12.82 8.67,12.82 L8.67,11.06 C8.70188656,10.6714097 9.04116607,10.3812364 9.43,10.41 C9.53837526,10.4186243 9.6438555,10.4492476 9.74,10.5 C10.5773234,11.010005 11.5304401,11.2990368 12.51,11.34 C13.5091637,11.2671668 14.4810541,10.9807149 15.36,10.5 C15.36,10.5 16.54,10.26 16.56,11.06 C16.58,11.86 16.6,12.82 16.6,12.82 Z" id="LM_leftside1" fill="#FFFFFF"></path> </g> <g id="Group" transform="translate(0.000000, 81.000000)"> <image id="Bitmap" opacity="0.3" style="mix-blend-mode: multiply;" x="0" y="0" width="58" height="64" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADsAAABBCAYAAABvnNwUAAAAAXNSR0IArs4c6QAAAqRJREFUaAXtm01OwzAQhSlUYgNbJDalaxBHgAtwBg7AiVixYsOODScoN0DqAcoNoJUQq/CecaK64zhOm7T1yCNNf+zUns/P4xjkDIqiOOjKBrCu2mpqB3G3Dnywxm+8cYDzFBUX8BPvBd0WLtDcDL5oA90JrAW9Ref3cAL3bQR9hU/hMwDPYzrcGHYJ9AEd3sCpcN9WKkvYZ/gkBni4SVQroFR2G6AMmf1cwUdwkzaIpRmYObuO2w7v8P4G/4ZzwdiFf6HfF/g13MzUOp5DXNDaMIpcdcdw5ui2pi668hpVvrQenFlrwaLh6A684XVb6Ay8TS1vD61z1jZGNanqGM7Odm0cfK4ZxhCjN39bwVpQNsqVd5sL0j9F+LUROBoWoM50Qb/B/AjH1VttEDga1sJFLQS9ocQ1XAscBWun777laQidwIzXbD4Q/xS3o6JxNbag+5qnTcAjXFDt1YOwAE0hT0PAzp0iCItWOB1SyNMQcFVXC2unb0p5WkHVffDCJpyndZymXMAqyNNaYAGLK1Xl6TK5A6sxT72wWvNUwGrOUwGLArV56sBqz1MHFl/4r0/+Ic4NBBVWa1yNuVHmhlk1KBUsbz3OhpkVGq2E1cgmmDKsGBIlBVlZJUIKjKysGBIlBVlZJUIKjKysGBIlBVlZJUIKjKysGBIlBVlZJUIKjKysGBIlBVlZJUIKjKysGBIlBVlZJUIKjKysGBIlBVlZJUIKjFJZnu3XaA4XYXly8xMe9WxMQiNCHnKRz9gRXn/gfILiDH4OP4anbgR9hz/BP3D69pdAQ3yY41zFhF+spX7coAR9BI/zrIA5XL0CTNl5ziJVmyFw71NczuNp9uQMQasDyQkSm9PjFHA1dgeWlfYA2Op1SX0HqLMKl8EL2LJC4/sftL72OnfR538AAAAASUVORK5CYII="></image> <path d="M49.98,61.51 L7.29,61.51 C4.09779415,61.51 1.51,58.9222059 1.51,55.73 L1.51,26.09 C11.87,12.03 19.63,2.22 19.63,2.22 L20.23,2.22 C20.23,2.22 39.69,2.37 44.09,2.37 C45.013529,2.18179526 45.9580478,2.5786519 46.47,3.37 L55.73,12.9 L55.73,55.7 C55.7379772,57.2329575 55.1366519,58.7062958 54.0583133,59.7958867 C52.9799747,60.8854775 51.5129577,61.5020641 49.98,61.51 Z" id="LM_level2_grey-2" fill="#A8AAA8" fill-rule="nonzero"></path> </g> <g id="LM_total"> <g id="LM_whitepart" transform="translate(0.000000, 89.000000)" fill="#F1F1F1" fill-rule="nonzero"> <g id="LM_whitepart_combined"> <polygon id="LM_whitepart_top" points="44.46 53.9 37.31 46.53 13.52 15.46 13.52 0.6 0.46 16.74 0.46 47.96 1.46 55.65"></polygon> </g> </g> <g id="Group" transform="translate(5.000000, 87.000000)"> <image id="Bitmap" opacity="0.3" style="mix-blend-mode: multiply;" x="0" y="0" width="47" height="52" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAA1CAYAAAAHz2g0AAAAAXNSR0IArs4c6QAAAhhJREFUaAXtWttRwzAQxAyfpAWSb4YWoAFqoIBURAH8UAAVhEpMBxD+za6xFMmyQcqNLWnmbmbHj1in3btTYjvXdF13IbUGJvURMx5cA7LNxLkYX/YacN/gYAtc25PL7HzDbQu+R9e9SMBA/gEOnwCKWNJaOH8BDq6Iq3NndMjv4eMeYCaWtFs477OMuU8iWEKpgCOSfQTegC+AtbkGPjHPK3AH9NVziZ0kg3ou2B3Aslkj8pjGGgN3A9j1liwAg+mE6SSWLhtMEZj3jZckYKh7Rp3R3wGeMxyvbtECBvL8xuGi5TZH9IMARQnIXPcBafdElIAh2jnr3uXs7f8roMS6dxX8KaDUuo8SUAN5CpnMQMmL1o3+rAB8kPvHasxz9jjIQOmLdqzEE1BL3bsirICa6n5SAE5WU/eBgNrq3hMwlA4fB3Pc37tczto3a4APCHxQKOIOM0WJEcAx2e/tU4iba10B5lxVWxWQO12aAc2AMAJaQsIAiodrBsQhFDrQDAgDKB6uGRCHUOhAMyAMoHi4ZkAcQqEDzYAwgOLhmgFxCIUO3Azwn/YazONpBLAT5APwOkEKVEN+5Em+v8Y+CRjfyOXofeDksWBPBnszyHNj+jv6bhUcHPGO9IAPjK3dA2Hmndsy8u/AM3DqVMGBbbcZiWCKtkAp1oJI0CtEckHD0/CqneRtRwgvzGwMaNCtRU6BgMxEk6f/AY1G0nHf2MzkAAAAAElFTkSuQmCC"></image> <path d="M39.16,50.44 L8.07,50.44 C6.5353168,50.4426552 5.06258085,49.834865 3.97645681,48.7506168 C2.89033276,47.6663686 2.2799977,46.1946855 2.28,44.66 L2.28,22.41 C10.98,11.14 17.84,2 17.84,2 L39.16,2 C40.6998701,1.9893432 42.1803327,2.59359794 43.2729596,3.67871541 C44.3655865,4.76383288 44.9800369,6.24009301 44.98,7.78 L44.98,44.66 C44.98,46.1929513 44.3710375,47.6631169 43.2870772,48.7470772 C42.2031169,49.8310375 40.7329513,50.44 39.2,50.44 L39.16,50.44 Z" id="LM_top_grey-2" fill="#A8AAA8" fill-rule="nonzero"></path> </g> <g id="LM_top" transform="translate(17.000000, 112.000000)" fill="#6A6A6A" fill-rule="nonzero"> <g id="LM_top_total"> <path d="M2.58,1.95 L2.58,29.42 C2.53732346,30.0007732 2.04187943,30.443134 1.46,30.42 C0.901094365,30.4156223 0.441619994,29.9780276 0.41,29.42 L0.41,1.95 C0.449349984,1.38861093 0.909606462,0.949468178 1.47222361,0.93650465 C2.03484076,0.923541121 2.51483504,1.34101911 2.58,1.9 L2.58,1.95 Z M6.19,1.95 L6.19,29.42 C6.2296472,29.8325035 6.03195189,30.231808 5.67986701,30.4503653 C5.32778212,30.6689226 4.88221788,30.6689226 4.53013299,30.4503653 C4.17804811,30.231808 3.9803528,29.8325035 4.02,29.42 L4.02,1.95 C3.9803528,1.53749648 4.17804811,1.138192 4.53013299,0.919634704 C4.88221788,0.701077408 5.32778212,0.701077408 5.67986701,0.919634704 C6.03195189,1.138192 6.2296472,1.53749648 6.19,1.95 Z M9.81,1.95 L9.81,29.42 C9.8496472,29.8325035 9.65195189,30.231808 9.29986701,30.4503653 C8.94778212,30.6689226 8.50221788,30.6689226 8.15013299,30.4503653 C7.79804811,30.231808 7.6003528,29.8325035 7.64,29.42 L7.64,1.95 C7.6003528,1.53749648 7.79804811,1.138192 8.15013299,0.919634704 C8.50221788,0.701077408 8.94778212,0.701077408 9.29986701,0.919634704 C9.65195189,1.138192 9.8496472,1.53749648 9.81,1.95 Z M13.42,1.95 L13.42,29.42 C13.3873113,29.9829764 12.9306072,30.4280683 12.3669758,30.44625 C11.8033444,30.4644316 11.318904,30.0496992 11.25,29.49 L11.25,1.95 C11.2826887,1.38702361 11.7393928,0.941931677 12.3030242,0.923750018 C12.8666556,0.905568359 13.351096,1.3203008 13.42,1.88 L13.42,1.95 Z M17.04,1.95 L17.04,29.42 C17.0513034,30.0199642 16.5796777,30.5182857 15.98,30.54 C15.401933,30.5576338 14.9125708,30.1167669 14.87,29.54 L14.87,1.95 C14.9026887,1.38702361 15.3593928,0.941931677 15.9230242,0.923750018 C16.4866556,0.905568359 16.971096,1.3203008 17.04,1.88 L17.04,1.95 Z" id="LM_top_lines"></path> </g> </g> <circle id="LM_detail_2" fill="#9A9A9A" fill-rule="nonzero" cx="50.32" cy="137.11" r="2.24"></circle> <image id="Bitmap" opacity="0.3" style="mix-blend-mode: multiply;" x="44" y="0" width="38" height="38" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACcAAAAnCAYAAACMo1E1AAAAAXNSR0IArs4c6QAAAu1JREFUWAnNmD1y1EAQhb1bhJgjsMT8HAEuQGJHRJyOhAwCTmAyQqpMvOsbYDtGvE/Mm+oZaWUtaHfoqt75n/70WquSZtV13dkhtpKF+Y9V38gpbfeq7OSU2RTnsEBauZq7JkHVMIBdyiltgH2SU9oy8CGQs+AEdq4oALyQR5gaFpgMQiOZga/V3gnwzgNT5SRcUguw1/L3cuCAjGlcqV1bV3UYGLgP8q/yu4dUfFRtkpuVWoABCOgYTF6XKvUc1nFhT+VcGH6tGJMqjiqXwN5og6gWAZYwUkqareLV3jRr4Cy6FgHxVv5F/lP+S06alnT2ZG9iEOs8Mrheg5GOV/KPchYvCTS2FzGIRcw+iwajXKszGqo9T0792DYdz6SiYKLTeav62JUeo49Yo+nt06rBU6ezvkin9yUsFsxp5a99ynQqXGFkbSOHI9s6PWgZuJQ/k6NiCwOsAIzK+QHZAgxBLNAmCVb8W1spZjFQrhDIyrUGMyAcmQW4AbFnNigLFuByrlXP1A3AiB1Z+nuuoG0AFUMWLL7n4oSWdd77buSUvXJFB52NrFPcnTy/4qNc7GBCSyuEAq7oaEmWYmeBfM/ljsZwBYfhYCoGGkAOMmi4wcCJ4RAm3/t6ZeqFWqeKB7aa1EpBBIKDsreo3A/14LM+eP8sX+zXX2QZrN/Zb51q/J+v6QHwiSDfyb/Lj/FJyC0Tfe/3A0xOq9b0hrynSi8Xv5X3xxOCGdxOBZwmcFV5ger+ClN1UQOEL/5vqRyAEW1wVsIV6DX5ikEZNyhnHBs59+S/GhcPCAc5KAbgNomiammjZyVMSeclQAEXD3L6YX4OMKD8qPAZyYMnTQPlHDApyEY3aWM2B5Z3LpeqZlulGiDRIhRvHOy5Y/84aay+V7k4OahoMD4jAbS5n3bxIE3tDKX2/b40sjjaLDgW+HNNVYNQ2gC9SI3PKgG0WbnZUF44G84LKAOouw1Mu1aOI4861V43Wf4V3OSOCw7+BmjmA7QisxQnAAAAAElFTkSuQmCC"></image> <circle id="LM_detail_1" fill="#9A9A9A" fill-rule="nonzero" cx="21.66" cy="86.59" r="2.24"></circle> <g id="hole" transform="translate(45.000000, 1.000000)" fill-rule="nonzero"> <g id="Group" fill="#D42715"> <circle id="LM_red-2" cx="17.96" cy="17.95" r="17.06"></circle> </g> <g id="LM_details_in_red" transform="translate(2.000000, 2.000000)"> <circle id="LM_detail_red_hole4" fill="#D6EDFF" cx="12.9" cy="27.01" r="3.79"></circle> <circle id="LM_detail_red_hole3" fill="#D6EDFF" cx="4.75" cy="12.89" r="3.79"></circle> <circle id="LM_detail_red_hole2" fill="#D6EDFF" cx="18.87" cy="4.74" r="3.79"></circle> <circle id="LM_detail_red_hole1" fill="#D6EDFF" cx="27.02" cy="18.86" r="3.79"></circle> <path d="M18.18,15.31 C17.9816076,15.2705154 17.8089761,15.149396 17.7043432,14.9762761 C17.5997103,14.8031562 17.5727287,14.5940066 17.63,14.4 C17.84,13.68 17.99,13.07 17.99,13.07 C17.99,13.07 17.82,12.72 16.72,12.43 C15.62,12.14 15.37,12.37 15.37,12.37 L14.98,13.7 C14.98,13.7 14.82,14.42 14.17,14.24 L12.98,13.9 C12.98,13.9 12.58,14.03 12.38,14.96 C12.2599627,15.4271881 12.2395203,15.9143986 12.32,16.39 L13.57,16.72 C13.9132251,16.8260991 14.1147049,17.1808788 14.03,17.53 C13.87,18.14 13.7,18.74 13.7,18.74 C13.7,18.74 13.82,19.04 14.9,19.36 C15.98,19.68 16.32,19.45 16.32,19.45 L16.64,18.23 C16.64,18.23 16.9,17.47 17.64,17.64 C18.04,17.7533333 18.44,17.8833333 18.84,18.03 C19.3790257,17.4116231 19.6330766,16.5950309 19.54,15.78 C18.89,15.55 18.18,15.31 18.18,15.31 Z" id="LM_detail_hole" fill="#1F1F1F"></path> <path d="M15.62,23.13 L14.07,22.9 L12.54,22.33 C12.29437,22.2663058 12.1467122,22.015735 12.21,21.77 L12.76,19.72 C12.8281001,19.4784149 13.0772913,19.3360199 13.32,19.4 L14.77,20 L16.4,20.22 C16.64563,20.2836942 16.7932878,20.534265 16.73,20.78 L16.18,22.83 C16.1519467,22.9468655 16.0773095,23.0471692 15.9734274,23.1076097 C15.8695454,23.1680501 15.7454609,23.1833663 15.63,23.15 L15.62,23.13 Z" id="LM_detail_red4" fill="#393939"></path> <path d="M23.13,16.2 L22.87,17.75 L22.3,19.27 C22.2716803,19.3872072 22.1975067,19.4881458 22.0941102,19.5501837 C21.9907137,19.6122216 21.8667451,19.6301684 21.75,19.6 L19.69,19.05 C19.4484149,18.9818999 19.3060199,18.7327087 19.37,18.49 L19.98,17.05 L20.2,15.42 C20.2283197,15.3027928 20.3024933,15.2018542 20.4058898,15.1398163 C20.5092863,15.0777784 20.6332549,15.0598316 20.75,15.09 L22.75,15.64 C22.9915851,15.7081001 23.1339801,15.9572913 23.07,16.2 L23.13,16.2 Z" id="LM_detail_red3" fill="#393939"></path> <path d="M16.19,8.69 L17.74,8.94 L19.27,9.51 C19.5107539,9.57376787 19.6570302,9.81756168 19.6,10.06 L19.05,12.11 C18.9818999,12.3515851 18.7327087,12.4939801 18.49,12.43 L17.04,11.83 L15.41,11.61 C15.167847,11.5417439 15.0223875,11.2949036 15.08,11.05 L15.63,9 C15.6580533,8.88313454 15.7326905,8.78283079 15.8365726,8.72239033 C15.9404546,8.66194987 16.0645391,8.64663373 16.18,8.68 L16.19,8.69 Z" id="LM_detail_red2" fill="#393939"></path> <path d="M8.68,15.62 L8.98,14.07 L9.55,12.55 C9.57831973,12.4327928 9.65249325,12.3318542 9.75588978,12.2698163 C9.85928631,12.2077784 9.98325491,12.1898316 10.1,12.22 L12.16,12.77 C12.4015851,12.8381001 12.5439801,13.0872913 12.48,13.33 L11.87,14.77 L11.65,16.4 C11.6216803,16.5172072 11.5475067,16.6181458 11.4441102,16.6801837 C11.3407137,16.7422216 11.2167451,16.7601684 11.1,16.73 L9.1,16.18 C8.85841494,16.1118999 8.71601994,15.8627087 8.78,15.62 L8.68,15.62 Z" id="LM_detail_red1" fill="#393939"></path> </g> </g> </g> </g> </g> </svg>`;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        visuals.MEDIUM_MOTOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 48 68"><defs><linearGradient id="linear-gradient" x1="-427.2" y1="440.79" x2="-427.2" y2="440.63" gradientTransform="matrix(44.14 0 0 -44.15 18878.72 19502.57)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a8aaa8"/><stop offset="1" stop-color="#535453"/></linearGradient></defs><g style="isolation:isolate" transform="translate(0 20)"><g id="svg7610"><g id="Medium_Motor" data-name="Medium Motor"><g id="medmotor_box" data-name="medmotor box"><path id="medmotor_box_wgradient" data-name="medmotor box wgradient" d="M2.57 0h39a2.36 2.36 0 0 1 2.57 2v40.33c0 1-1.1 1.82-2.57 1.82h-39C1.1 44.15 0 43.34 0 42.33V2a2.36 2.36 0 0 1 2.57-2z" transform="translate(2 1.84)" fill="url(#linear-gradient)"/></g><g id="medmotor_star" data-name="medmotor star"><image width="48" height="48" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAxCAYAAACcXioiAAAACXBIWXMAAAsSAAALEgHS3X78AAACfElEQVRoQ+2aPXLbMBBG32ZUijlCnDo/R1AukCoHyAFS5Sw5g5t0bnwCu0ofpTZ9A1usvSmwoClRJEEAI4gzejMcqliS+2FB4AMoUVVyISICrIErO3dpgBpoNONDJde9RKTCJf4R+Ga/u9TADbAFalXdkYEsAiz5L8B3nICxCmyBa+Auh4jVVMAUneR/ABugAuRIaIUT9w4TJyLJIpIEWJ+/wrX8Bng7fgViMRtcRR5F5G/KO/FmKiCANa5Vq6nADhXwwY7DrjaLHALgeJcZQ4D32MtulYwil4AYfOXOogKxRLe8p7SAZC4CSnMRUJrBmThwbBbSRxIh4HFDs3VPwIQl7oXj/M1U3BBr3PUAY3aiEZGjVnzPjQZY4mOscbNqjIgGeLDzGINWvBUQaImHSOlGIUZu2IqbgAr4CtwCT8AL7sbndLzgcrvF5Vq1jQ98An5bwNSNSh9PuFw/A+KH0RhLXIo9K96dB1L68SnZs+JLnchaK75UAWA9ZskCgGULUFiugAZ4BJquAB0IPjcUZz9ugNoL8IqSNplOxA74Z0ezUlU1p3eNG5787tocUuaQOZXfAfe4XB9UVVcAqroTkTsLaghzoZ5TuFGPb+jWzA3Z6dBk/Hrgp53nVEJx7vKXnUMq0XBgp/cWNFaJbe+yYXzCoS14SINL/g9hAnors96KbM5Gqy0Dg+MHUNxjo+6z1Hmg5SKgNBcBpSktIGrk6VJSQOsopwLHKCVAed2sqmPnAMgnICaB9sv9VOAYOQTEWPEdGZKHRAFWeu8Q74Fnpjemnnm1xEndBxI/dEOUFe9Z4hSy/FcCZlnxniVOIZsACPhKYaR2my5ZBZTgP7HrUIs43RAaAAAAAElFTkSuQmCC" style="mix-blend-mode:multiply" opacity=".3"/><path id="medmotor_cut-2" data-name="medmotor cut-2" d="M0 21.25A6.21 6.21 0 0 1 6.22 15H15V6.23A6.22 6.22 0 0 1 21.24 0h1.66a6.22 6.22 0 0 1 6.22 6.22V15h8.8a6.21 6.21 0 0 1 6.22 6.22v1.66a6.21 6.21 0 0 1-6.22 6.22h-8.8v8.8a6.21 6.21 0 0 1-6.22 6.22h-1.66A6.22 6.22 0 0 1 15 37.93v-8.8H6.22A6.22 6.22 0 0 1 0 22.92z" transform="translate(2 1.84)" fill="#a8aaa8"/><circle id="medmotor_hole_4" data-name="medmotor hole 4" cx="39.77" cy="24" r="4.85" fill="#393939"/><circle id="medmotor_hole_3" data-name="medmotor hole 3" cx="8.37" cy="24" r="4.85" fill="#393939"/><circle id="medmotor_hole_2" data-name="medmotor hole 2" cx="24.15" cy="8.22" r="4.85" fill="#393939"/><circle id="medmotor_hole_1" data-name="medmotor hole 1" cx="24.15" cy="39.62" r="4.85" fill="#393939"/></g><g id="medmotor_red" data-name="medmotor red"><circle cx="24.3" cy="24" r="6.75" fill="#d42715"/><circle cx="24.3" cy="24" r="6.63" fill="none" stroke="#a20800" stroke-width=".25"/></g><path id="medmotor_Hole" data-name="medmotor Hole" d="M20.59 19.46s-.05 1-.77 1h-1.46a2.38 2.38 0 0 0-.45 1.69c0 1.27.36 1.6.36 1.6h1.62a.64.64 0 0 1 .7.59.21.21 0 0 1 0 .11v1.67a4 4 0 0 0 1.77.29 6.88 6.88 0 0 0 1.64-.26v-1.67a.73.73 0 0 1 .73-.7 9.89 9.89 0 0 0 1.44-.14s.4-.37.44-1.63-.36-1.64-.36-1.64H24.6a.65.65 0 0 1-.75-.51.49.49 0 0 1 0-.17 11.22 11.22 0 0 1 0-1.64 4.78 4.78 0 0 0-3.25 0c-.02.69-.01 1.41-.01 1.41z" transform="translate(2 1.84)"/></g></g></g></svg>`;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    pxsim.NXT_LIGHT_SENSOR_SVG = `
    <svg width="100%" height="100%" viewBox="0 0 296 388" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" xmlns:affinity="https://www.affinity.studio/" style="fill-rule:evenodd;clip-rule:evenodd;stroke-miterlimit:10;"><rect id="Artboard1" x="0" y="0" width="295.292" height="387.363" style="fill:none;"/><g id="sensor"><rect id="leg" x="100.583" y="283.161" width="94.5" height="99.22" style="fill:url(#_Linear1);"/><g id="cover"><clipPath id="_clip2"><path id="curve" d="M268.875,75.298c0,-26.083 -21.167,-47.25 -47.25,-47.25l-147.625,-0c-26.083,0 -47.25,21.167 -47.25,47.25l-0,80.333l-15.958,0c-1.625,0 -2.958,-1.333 -2.958,-2.958l0,-77.375c-0,-36.542 29.625,-66.125 66.167,-66.125l147.625,0c36.542,0 66.125,29.625 66.125,66.125l0,77.375c0,1.625 -1.333,2.958 -2.958,2.958l-15.958,0l0,-80.333l0.042,-0Z" clip-rule="nonzero"/></clipPath><g clip-path="url(#_clip2)"><use xlink:href="#_Image3" x="7.833" y="9.173" width="280px" height="147px"/></g><path id="curve-shadow" d="M268.875,155.631l0,-80.333c0,-26.083 -21.167,-47.25 -47.25,-47.25l-147.625,-0c-26.083,0 -47.25,21.167 -47.25,47.25l-0,80.333" style="fill:none;fill-rule:nonzero;stroke:#000;stroke-width:4.17px;"/></g><clipPath id="_clip4"><path id="box" d="M221.625,28.048c26.078,0 47.25,21.172 47.25,47.25l0,160.625c0,26.078 -21.172,47.25 -47.25,47.25l-147.625,0c-26.078,0 -47.25,-21.172 -47.25,-47.25l0,-160.625c0,-26.078 21.172,-47.25 47.25,-47.25l147.625,-0Z"/></clipPath><g clip-path="url(#_clip4)"><use xlink:href="#_Image5" x="26.75" y="28.048" width="242px" height="255px"/></g><g id="face-insert"><path id="face-insert1" affinity:id="face-insert" d="M207.873,226.214c-0.489,10.042 -0.699,25.833 -0.77,28.857c-0.135,5.783 -0.552,22.214 -0.547,24.589c0.003,1.212 -0.027,2.087 -0.143,2.681c-0.109,0.554 -0.293,0.831 -0.619,0.831l-116.082,0c-0.326,-0 -0.746,-0.181 -0.882,-0.69c-0.168,-0.63 -0.218,-1.479 -0.277,-2.963c-0.113,-2.819 -0.33,-18.665 -0.258,-24.448c0.035,-2.782 -0.421,-18.276 -0.878,-28.857l0.003,-80.056c0,-5 0.849,-10.94 2.247,-15.741c1.474,-5.059 4.123,-10.801 7.007,-15.211c3.339,-5.105 8.321,-10.467 13.149,-14.194c3.107,-2.399 7.12,-4.868 10.657,-6.57c3.984,-1.917 8.544,-3.543 13.234,-4.6c4.69,-1.057 9.509,-1.547 13.93,-1.547c4.421,0 9.24,0.49 13.93,1.547c4.69,1.057 9.251,2.683 13.234,4.6c3.537,1.702 7.549,4.171 10.657,6.57c4.828,3.727 9.811,9.089 13.149,14.194c2.884,4.41 5.533,10.152 7.007,15.211c1.398,4.801 2.247,10.741 2.247,15.741l0.003,80.056Z" style="fill:url(#_Linear6);"/><clipPath id="_clip7"><path id="face-insert-bottom" d="M205.38,283.173l-115.469,0l0,-0.007c2.034,-1.883 4.255,-3.741 6.687,-5.542c2.703,-2.002 5.664,-3.93 8.938,-5.726c3.274,-1.795 6.895,-3.467 10.753,-4.866c7.717,-2.799 16.468,-4.535 25.732,-4.535l11.254,0c9.264,-0 18.015,1.736 25.732,4.535c3.859,1.399 7.479,3.071 10.753,4.866c3.274,1.795 6.236,3.724 8.938,5.726c2.431,1.801 4.652,3.658 6.681,5.536"/></clipPath><g clip-path="url(#_clip7)"><use xlink:href="#_Image8" x="89.911" y="262.497" width="116px" height="21px"/></g><g id="partiton"><path id="partition-bottom-shadow" d="M154.469,188.678l53.402,0l0,35.502l-120.437,0l0,-35.502l53.4,-0c2.081,-0.938 4.389,-1.461 6.818,-1.461c2.429,0 4.737,0.522 6.818,1.461Z" style="fill:url(#_Radial9);"/><clipPath id="_clip10"><rect id="partition-top-shadow" x="87.433" y="163.75" width="120.437" height="13.117"/></clipPath><g clip-path="url(#_clip10)"><use xlink:href="#_Image11" x="87.433" y="168.75" width="121px" height="9px"/></g><path id="partition" d="M140.816,176.867l-53.383,0l0,11.811l53.383,0c4.34,-1.969 9.319,-1.969 13.659,0l53.395,-0l0,-11.811l-53.395,0c-4.34,1.969 -9.319,1.969 -13.659,0Z" style="fill:url(#_Linear12);"/></g><path id="led" d="M147.646,187.497c-8.963,0 -16.24,7.277 -16.24,16.24c0,8.963 7.277,16.24 16.24,16.24c8.963,0 16.24,-7.277 16.24,-16.24c0,-8.963 -7.277,-16.24 -16.24,-16.24Z" style="fill:url(#_Radial13);"/><path d="M147.646,187.497c8.963,0 16.24,7.277 16.24,16.24c0,8.963 -7.277,16.24 -16.24,16.24c-8.963,0 -16.24,-7.277 -16.24,-16.24c0,-8.963 7.277,-16.24 16.24,-16.24Zm0,2.083c-7.813,0 -14.157,6.343 -14.157,14.157c0,7.813 6.343,14.157 14.157,14.157c7.813,0 14.157,-6.343 14.157,-14.157c0,-7.813 -6.343,-14.157 -14.157,-14.157Z"/><path id="photoresistor" d="M147.646,145.567c-8.963,0 -16.24,7.277 -16.24,16.24c0,8.963 7.277,16.24 16.24,16.24c8.963,0 16.24,-7.277 16.24,-16.24c0,-8.963 -7.277,-16.24 -16.24,-16.24Z" style="fill:url(#_Radial14);"/><path d="M147.646,143.484c10.113,0 18.323,8.21 18.323,18.323c0,10.113 -8.21,18.323 -18.323,18.323c-10.113,0 -18.323,-8.21 -18.323,-18.323c0,-10.113 8.21,-18.323 18.323,-18.323Zm0,2.083c-8.963,0 -16.24,7.277 -16.24,16.24c0,8.963 7.277,16.24 16.24,16.24c8.963,0 16.24,-7.277 16.24,-16.24c0,-8.963 -7.277,-16.24 -16.24,-16.24Z"/></g></g><defs><linearGradient id="_Linear1" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="matrix(0,-99.220351,99.208333,0,147.833333,382.381054)"><stop offset="0" style="stop-color:#848484;stop-opacity:1"/><stop offset="1" style="stop-color:#595a5a;stop-opacity:1"/></linearGradient><image id="_Image3" width="280px" height="147px" xlink:href="data:image/jpeg;base64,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"/><image id="_Image5" width="242px" height="255px" xlink:href="data:image/jpeg;base64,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"/><linearGradient id="_Linear6" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="matrix(0,-88.570624,139.287869,0,147.8125,176.866619)"><stop offset="0" style="stop-color:#e87108;stop-opacity:1"/><stop offset="1" style="stop-color:#ad5406;stop-opacity:1"/></linearGradient><image id="_Image8" width="116px" height="21px" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHQAAAAVCAYAAACXMsrYAAAACXBIWXMAAA7EAAAOxAGVKw4bAAABG0lEQVRoge1ZQQ6DMAyjNNK+uc/uXd0VjWYkJG1iwGdobceGCsrn/WrLg8tgjSbwwBdUohkAAeFRRqVgEA3DxhyE8NOyYBANA5g5VCyEb17tjPJt71Cw9HqDkx85aFoZVunSl44QD++ca6SzDU1Xvhsf3jSzYBsqwWyD04WMwRBfhIuaDkUIBruaK1xsiC/CRU0NzQTO6yK5SIpEXnFSYAf6K2gno6cYRKskd5wU2IEeYqOrXew09U8OVdOXBf2GIVBIbODTT93QEGuNAY/OA9WzP9AY4tj5duA/oiAKr6kKCexujmi20u3s4RLzU3gtHqiKwCh0uE7npNgwwi/1IzfyK4jzredwUICpfDqb5TgUOXNwNzVr4Dq+fQEIxjaZNR7N8gAAAABJRU5ErkJggg=="/><radialGradient id="_Radial9" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(0.166667,16.428707,-99.692571,1.011366,147.645833,187.30799)"><stop offset="0" style="stop-color:#000;stop-opacity:0.5"/><stop offset="0.49" style="stop-color:#000;stop-opacity:0.12"/><stop offset="1" style="stop-color:#000;stop-opacity:0"/></radialGradient><image id="_Image11" width="121px" height="9px" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHkAAAAJCAYAAAAW2IOIAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAATklEQVRYhe3V0QkAIQwE0ZFbEa7/fvXPBiQEkn0FyMASHMDAShMeuTyP3ICALzvCrh3xqEduQMDMjrBYAlZ2hMUS8GdHFBPyr77wJTdwAFexAkap8YPoAAAAAElFTkSuQmCC"/><linearGradient id="_Linear12" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="matrix(0,11.811024,-11.811024,0,207.863553,176.866619)"><stop offset="0" style="stop-color:#ad5406;stop-opacity:1"/><stop offset="0.1" style="stop-color:#c66007;stop-opacity:1"/><stop offset="0.2" style="stop-color:#de6c08;stop-opacity:1"/><stop offset="0.51" style="stop-color:#e87108;stop-opacity:1"/><stop offset="0.81" style="stop-color:#de6c08;stop-opacity:1"/><stop offset="0.91" style="stop-color:#c66007;stop-opacity:1"/><stop offset="1" style="stop-color:#ad5406;stop-opacity:1"/></linearGradient><radialGradient id="_Radial13" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(-16.240157,0,-0,-16.240157,147.645833,203.736697)"><stop offset="0" style="stop-color:#f5c4bc;stop-opacity:1"/><stop offset="0.51" style="stop-color:#f3b6ac;stop-opacity:1"/><stop offset="1" style="stop-color:#ec8879;stop-opacity:1"/></radialGradient><radialGradient id="_Radial14" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(16.073491,0,0,16.073491,147.645491,161.807564)"><stop offset="0" style="stop-color:#fff;stop-opacity:1"/><stop offset="0.59" style="stop-color:#e7e7e7;stop-opacity:1"/><stop offset="0.8" style="stop-color:#b3b3b3;stop-opacity:1"/><stop offset="1" style="stop-color:#808080;stop-opacity:1"/></radialGradient></defs></svg>
    `;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    pxsim.NXT_SOUND_SENSOR_SVG = `
    <svg width="100%" height="100%" viewBox="0 0 296 388" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" xmlns:affinity="https://www.affinity.studio/" style="fill-rule:evenodd;clip-rule:evenodd;stroke-miterlimit:10;"><rect id="Artboard1" x="0" y="0" width="295.292" height="387.363" style="fill:none;"/><g id="sensor"><rect id="leg" x="100.563" y="282.945" width="94.5" height="99.436" style="fill:url(#_Linear1);"/><g id="cover"><clipPath id="_clip2"><path id="curve" d="M268.897,75.277c0,-26.083 -21.167,-47.25 -47.25,-47.25l-147.625,-0c-26.083,0 -47.25,21.167 -47.25,47.25l0,80.333l-15.958,0c-1.625,0 -2.958,-1.333 -2.958,-2.958l0,-77.375c-0,-36.542 29.625,-66.125 66.167,-66.125l147.625,-0c36.542,0 66.125,29.625 66.125,66.125l0,77.375c0,1.625 -1.333,2.958 -2.958,2.958l-15.958,0l0,-80.333l0.042,-0Z" clip-rule="nonzero"/></clipPath><g clip-path="url(#_clip2)"><use xlink:href="#_Image3" x="7.855" y="9.152" width="280px" height="147px"/></g><path id="curve-shadow" d="M268.897,155.61l0,-80.333c0,-26.083 -21.167,-47.25 -47.25,-47.25l-147.625,-0c-26.083,0 -47.25,21.167 -47.25,47.25l0,80.333" style="fill:none;fill-rule:nonzero;stroke:#000;stroke-width:4.17px;"/></g><clipPath id="_clip4"><path id="box" d="M221.793,28.048c26.078,0 47.25,21.172 47.25,47.25l0,160.625c0,26.078 -21.172,47.25 -47.25,47.25l-147.625,0c-26.078,0 -47.25,-21.172 -47.25,-47.25l0,-160.625c0,-26.078 21.172,-47.25 47.25,-47.25l147.625,-0Z"/></clipPath><g clip-path="url(#_clip4)"><use xlink:href="#_Image5" x="26.918" y="28.048" width="242px" height="255px"/></g><g id="front-panel"><path d="M44.47,78.741l0,34.961l67.825,0c4.636,0 9.082,-1.842 12.36,-5.12c3.278,-3.278 5.12,-7.724 5.12,-12.36c-0,-4.636 -1.842,-9.082 -5.12,-12.36c-3.278,-3.278 -7.724,-5.12 -12.36,-5.12l-67.825,0m-0,59.388l0,34.961l67.825,0c4.636,0 9.082,-1.842 12.36,-5.12c3.278,-3.278 5.12,-7.724 5.12,-12.36c-0,-4.636 -1.842,-9.082 -5.12,-12.36c-3.278,-3.278 -7.724,-5.12 -12.36,-5.12l-67.825,0m-0,59.432l0,34.961l67.825,0c4.636,0 9.082,-1.842 12.36,-5.12c3.278,-3.278 5.12,-7.724 5.12,-12.36c-0,-4.636 -1.842,-9.082 -5.12,-12.36c-3.278,-3.278 -7.724,-5.12 -12.36,-5.12l-67.825,0m207.015,-118.843l0,34.961l-67.825,0c-4.636,0 -9.082,-1.842 -12.36,-5.12c-3.278,-3.278 -5.12,-7.724 -5.12,-12.36c0,-4.636 1.842,-9.082 5.12,-12.36c3.278,-3.278 7.724,-5.12 12.36,-5.12l67.825,0m0,59.388l0,34.961l-67.825,0c-4.636,0 -9.082,-1.842 -12.36,-5.12c-3.278,-3.278 -5.12,-7.724 -5.12,-12.36c0,-4.636 1.842,-9.082 5.12,-12.36c3.278,-3.278 7.724,-5.12 12.36,-5.12l67.825,0m0,59.432l0,34.961l-67.825,0c-4.636,0 -9.082,-1.842 -12.36,-5.12c-3.278,-3.278 -5.12,-7.724 -5.12,-12.36c0,-4.636 1.842,-9.082 5.12,-12.36c3.278,-3.278 7.724,-5.12 12.36,-5.12l67.825,0m-178.976,-151.901l32.48,0l0,5.02c0,0.893 -0.073,1.808 -0.233,2.744l-0.017,0.098c-0.085,0.479 -0.193,0.964 -0.328,1.453c-0.119,0.434 -0.258,0.868 -0.416,1.299l-0.058,0.155c-0.361,0.953 -0.818,1.893 -1.386,2.809c-0.141,0.227 -0.289,0.454 -0.443,0.676c-0.153,0.222 -0.312,0.44 -0.476,0.654c-0.291,0.379 -0.599,0.746 -0.925,1.101l-0.124,0.134c-0.371,0.394 -0.763,0.773 -1.179,1.134c-0.414,0.36 -0.853,0.704 -1.305,1.023c-0.902,0.635 -1.861,1.175 -2.877,1.616c-0.507,0.22 -1.032,0.417 -1.563,0.586c-0.531,0.169 -1.067,0.309 -1.608,0.421c-1.082,0.225 -2.182,0.339 -3.302,0.339c-1.204,0 -2.392,-0.132 -3.565,-0.396c-0.587,-0.132 -1.162,-0.296 -1.724,-0.489c-0.566,-0.195 -1.119,-0.42 -1.659,-0.676c-0.532,-0.252 -1.051,-0.533 -1.557,-0.844c-0.515,-0.316 -1.006,-0.658 -1.475,-1.023c-0.928,-0.723 -1.766,-1.536 -2.512,-2.435c-1.334,-1.606 -2.276,-3.361 -2.885,-5.153c-0.609,-1.792 -0.863,-3.537 -0.863,-5.224l0,-5.02m59.064,0l32.48,0l0,5.02c0,0.893 -0.073,1.808 -0.233,2.744l-0.017,0.098c-0.085,0.479 -0.193,0.964 -0.328,1.453c-0.119,0.434 -0.258,0.868 -0.416,1.299l-0.058,0.155c-0.361,0.953 -0.818,1.893 -1.386,2.809c-0.141,0.227 -0.289,0.454 -0.443,0.676c-0.153,0.222 -0.312,0.44 -0.476,0.654c-0.291,0.379 -0.599,0.746 -0.925,1.101l-0.124,0.134c-0.371,0.394 -0.763,0.773 -1.179,1.134c-0.414,0.36 -0.853,0.704 -1.305,1.023c-0.902,0.635 -1.861,1.175 -2.877,1.616c-0.507,0.22 -1.032,0.417 -1.563,0.586c-0.531,0.169 -1.067,0.309 -1.608,0.421c-1.082,0.225 -2.182,0.339 -3.302,0.339c-1.204,0 -2.392,-0.132 -3.565,-0.396c-0.587,-0.132 -1.162,-0.296 -1.724,-0.489c-0.566,-0.195 -1.119,-0.42 -1.659,-0.676c-0.532,-0.252 -1.051,-0.533 -1.557,-0.844c-0.515,-0.316 -1.006,-0.658 -1.475,-1.023c-0.928,-0.723 -1.766,-1.536 -2.512,-2.435c-1.334,-1.606 -2.276,-3.361 -2.885,-5.153c-0.609,-1.792 -0.863,-3.537 -0.863,-5.224l0,-5.02m59.055,0l32.48,0l0,5.02c0,0.893 -0.073,1.808 -0.233,2.744l-0.017,0.098c-0.085,0.479 -0.193,0.964 -0.328,1.453c-0.119,0.434 -0.258,0.868 -0.416,1.299l-0.058,0.155c-0.361,0.953 -0.818,1.893 -1.386,2.809c-0.141,0.227 -0.289,0.454 -0.443,0.676c-0.153,0.222 -0.312,0.44 -0.476,0.654c-0.291,0.379 -0.599,0.746 -0.925,1.101l-0.124,0.134c-0.371,0.394 -0.763,0.773 -1.179,1.134c-0.414,0.36 -0.853,0.704 -1.305,1.023c-0.902,0.635 -1.861,1.175 -2.877,1.616c-0.507,0.22 -1.032,0.417 -1.563,0.586c-0.531,0.169 -1.067,0.309 -1.608,0.421c-1.082,0.225 -2.182,0.339 -3.302,0.339c-1.204,0 -2.392,-0.132 -3.565,-0.396c-0.587,-0.132 -1.162,-0.296 -1.724,-0.489c-0.566,-0.195 -1.119,-0.42 -1.659,-0.676c-0.532,-0.252 -1.051,-0.533 -1.557,-0.844c-0.515,-0.316 -1.006,-0.658 -1.475,-1.023c-0.928,-0.723 -1.766,-1.536 -2.512,-2.435c-1.334,-1.606 -2.276,-3.361 -2.885,-5.153c-0.609,-1.792 -0.863,-3.537 -0.863,-5.224l0,-5.02m-118.119,219.962l32.48,0l0,-5.02c0,-0.893 -0.073,-1.808 -0.233,-2.744l-0.017,-0.098c-0.085,-0.479 -0.193,-0.964 -0.328,-1.453c-0.119,-0.434 -0.258,-0.868 -0.416,-1.299l-0.058,-0.155c-0.361,-0.953 -0.818,-1.893 -1.386,-2.809c-0.141,-0.227 -0.289,-0.454 -0.443,-0.676c-0.153,-0.222 -0.312,-0.44 -0.476,-0.654c-0.291,-0.379 -0.599,-0.746 -0.925,-1.101l-0.124,-0.134c-0.371,-0.394 -0.763,-0.773 -1.179,-1.134c-0.414,-0.36 -0.853,-0.704 -1.305,-1.023c-0.902,-0.635 -1.861,-1.175 -2.877,-1.616c-0.507,-0.22 -1.032,-0.417 -1.563,-0.586c-0.531,-0.169 -1.067,-0.309 -1.608,-0.421c-1.082,-0.225 -2.182,-0.339 -3.302,-0.339c-1.204,0 -2.392,0.132 -3.565,0.396c-0.587,0.132 -1.162,0.296 -1.724,0.489c-0.566,0.195 -1.119,0.42 -1.659,0.676c-0.532,0.252 -1.051,0.533 -1.557,0.844c-0.515,0.316 -1.006,0.658 -1.475,1.023c-0.928,0.723 -1.766,1.536 -2.512,2.435c-1.334,1.606 -2.276,3.361 -2.885,5.153c-0.609,1.792 -0.863,3.537 -0.863,5.224l0,5.02m59.064,0l32.48,0l0,-5.02c0,-0.893 -0.073,-1.808 -0.233,-2.744l-0.017,-0.098c-0.085,-0.479 -0.193,-0.964 -0.328,-1.453c-0.119,-0.434 -0.258,-0.868 -0.416,-1.299l-0.058,-0.155c-0.361,-0.953 -0.818,-1.893 -1.386,-2.809c-0.141,-0.227 -0.289,-0.454 -0.443,-0.676c-0.153,-0.222 -0.312,-0.44 -0.476,-0.654c-0.291,-0.379 -0.599,-0.746 -0.925,-1.101l-0.124,-0.134c-0.371,-0.394 -0.763,-0.773 -1.179,-1.134c-0.414,-0.36 -0.853,-0.704 -1.305,-1.023c-0.902,-0.635 -1.861,-1.175 -2.877,-1.616c-0.507,-0.22 -1.032,-0.417 -1.563,-0.586c-0.531,-0.169 -1.067,-0.309 -1.608,-0.421c-1.082,-0.225 -2.182,-0.339 -3.302,-0.339c-1.204,0 -2.392,0.132 -3.565,0.396c-0.587,0.132 -1.162,0.296 -1.724,0.489c-0.566,0.195 -1.119,0.42 -1.659,0.676c-0.532,0.252 -1.051,0.533 -1.557,0.844c-0.515,0.316 -1.006,0.658 -1.475,1.023c-0.928,0.723 -1.766,1.536 -2.512,2.435c-1.334,1.606 -2.276,3.361 -2.885,5.153c-0.609,1.792 -0.863,3.537 -0.863,5.224l0,5.02m59.049,0l32.48,0l0,-5.02c0,-0.893 -0.073,-1.808 -0.233,-2.744l-0.017,-0.098c-0.085,-0.479 -0.193,-0.964 -0.328,-1.453c-0.119,-0.434 -0.258,-0.868 -0.416,-1.299l-0.058,-0.155c-0.361,-0.953 -0.818,-1.893 -1.386,-2.809c-0.141,-0.227 -0.289,-0.454 -0.443,-0.676c-0.153,-0.222 -0.312,-0.44 -0.476,-0.654c-0.291,-0.379 -0.599,-0.746 -0.925,-1.101l-0.124,-0.134c-0.371,-0.394 -0.763,-0.773 -1.179,-1.134c-0.414,-0.36 -0.853,-0.704 -1.305,-1.023c-0.902,-0.635 -1.861,-1.175 -2.877,-1.616c-0.507,-0.22 -1.032,-0.417 -1.563,-0.586c-0.531,-0.169 -1.067,-0.309 -1.608,-0.421c-1.082,-0.225 -2.182,-0.339 -3.302,-0.339c-1.204,0 -2.392,0.132 -3.565,0.396c-0.587,0.132 -1.162,0.296 -1.724,0.489c-0.566,0.195 -1.119,0.42 -1.659,0.676c-0.532,0.252 -1.051,0.533 -1.557,0.844c-0.515,0.316 -1.006,0.658 -1.475,1.023c-0.928,0.723 -1.766,1.536 -2.512,2.435c-1.334,1.606 -2.276,3.361 -2.885,5.153c-0.609,1.792 -0.863,3.537 -0.863,5.224l0,5.02" style="fill:none;"/><clipPath id="_clip6"><path d="M44.47,78.741l0,34.961l67.825,0c4.636,0 9.082,-1.842 12.36,-5.12c3.278,-3.278 5.12,-7.724 5.12,-12.36c-0,-4.636 -1.842,-9.082 -5.12,-12.36c-3.278,-3.278 -7.724,-5.12 -12.36,-5.12l-67.825,0m-0,59.388l0,34.961l67.825,0c4.636,0 9.082,-1.842 12.36,-5.12c3.278,-3.278 5.12,-7.724 5.12,-12.36c-0,-4.636 -1.842,-9.082 -5.12,-12.36c-3.278,-3.278 -7.724,-5.12 -12.36,-5.12l-67.825,0m-0,59.432l0,34.961l67.825,0c4.636,0 9.082,-1.842 12.36,-5.12c3.278,-3.278 5.12,-7.724 5.12,-12.36c-0,-4.636 -1.842,-9.082 -5.12,-12.36c-3.278,-3.278 -7.724,-5.12 -12.36,-5.12l-67.825,0m207.015,-118.843l0,34.961l-67.825,0c-4.636,0 -9.082,-1.842 -12.36,-5.12c-3.278,-3.278 -5.12,-7.724 -5.12,-12.36c0,-4.636 1.842,-9.082 5.12,-12.36c3.278,-3.278 7.724,-5.12 12.36,-5.12l67.825,0m0,59.388l0,34.961l-67.825,0c-4.636,0 -9.082,-1.842 -12.36,-5.12c-3.278,-3.278 -5.12,-7.724 -5.12,-12.36c0,-4.636 1.842,-9.082 5.12,-12.36c3.278,-3.278 7.724,-5.12 12.36,-5.12l67.825,0m0,59.432l0,34.961l-67.825,0c-4.636,0 -9.082,-1.842 -12.36,-5.12c-3.278,-3.278 -5.12,-7.724 -5.12,-12.36c0,-4.636 1.842,-9.082 5.12,-12.36c3.278,-3.278 7.724,-5.12 12.36,-5.12l67.825,0m-178.976,-151.901l32.48,0l0,5.02c0,0.893 -0.073,1.808 -0.233,2.744l-0.017,0.098c-0.085,0.479 -0.193,0.964 -0.328,1.453c-0.119,0.434 -0.258,0.868 -0.416,1.299l-0.058,0.155c-0.361,0.953 -0.818,1.893 -1.386,2.809c-0.141,0.227 -0.289,0.454 -0.443,0.676c-0.153,0.222 -0.312,0.44 -0.476,0.654c-0.291,0.379 -0.599,0.746 -0.925,1.101l-0.124,0.134c-0.371,0.394 -0.763,0.773 -1.179,1.134c-0.414,0.36 -0.853,0.704 -1.305,1.023c-0.902,0.635 -1.861,1.175 -2.877,1.616c-0.507,0.22 -1.032,0.417 -1.563,0.586c-0.531,0.169 -1.067,0.309 -1.608,0.421c-1.082,0.225 -2.182,0.339 -3.302,0.339c-1.204,0 -2.392,-0.132 -3.565,-0.396c-0.587,-0.132 -1.162,-0.296 -1.724,-0.489c-0.566,-0.195 -1.119,-0.42 -1.659,-0.676c-0.532,-0.252 -1.051,-0.533 -1.557,-0.844c-0.515,-0.316 -1.006,-0.658 -1.475,-1.023c-0.928,-0.723 -1.766,-1.536 -2.512,-2.435c-1.334,-1.606 -2.276,-3.361 -2.885,-5.153c-0.609,-1.792 -0.863,-3.537 -0.863,-5.224l0,-5.02m59.064,0l32.48,0l0,5.02c0,0.893 -0.073,1.808 -0.233,2.744l-0.017,0.098c-0.085,0.479 -0.193,0.964 -0.328,1.453c-0.119,0.434 -0.258,0.868 -0.416,1.299l-0.058,0.155c-0.361,0.953 -0.818,1.893 -1.386,2.809c-0.141,0.227 -0.289,0.454 -0.443,0.676c-0.153,0.222 -0.312,0.44 -0.476,0.654c-0.291,0.379 -0.599,0.746 -0.925,1.101l-0.124,0.134c-0.371,0.394 -0.763,0.773 -1.179,1.134c-0.414,0.36 -0.853,0.704 -1.305,1.023c-0.902,0.635 -1.861,1.175 -2.877,1.616c-0.507,0.22 -1.032,0.417 -1.563,0.586c-0.531,0.169 -1.067,0.309 -1.608,0.421c-1.082,0.225 -2.182,0.339 -3.302,0.339c-1.204,0 -2.392,-0.132 -3.565,-0.396c-0.587,-0.132 -1.162,-0.296 -1.724,-0.489c-0.566,-0.195 -1.119,-0.42 -1.659,-0.676c-0.532,-0.252 -1.051,-0.533 -1.557,-0.844c-0.515,-0.316 -1.006,-0.658 -1.475,-1.023c-0.928,-0.723 -1.766,-1.536 -2.512,-2.435c-1.334,-1.606 -2.276,-3.361 -2.885,-5.153c-0.609,-1.792 -0.863,-3.537 -0.863,-5.224l0,-5.02m59.055,0l32.48,0l0,5.02c0,0.893 -0.073,1.808 -0.233,2.744l-0.017,0.098c-0.085,0.479 -0.193,0.964 -0.328,1.453c-0.119,0.434 -0.258,0.868 -0.416,1.299l-0.058,0.155c-0.361,0.953 -0.818,1.893 -1.386,2.809c-0.141,0.227 -0.289,0.454 -0.443,0.676c-0.153,0.222 -0.312,0.44 -0.476,0.654c-0.291,0.379 -0.599,0.746 -0.925,1.101l-0.124,0.134c-0.371,0.394 -0.763,0.773 -1.179,1.134c-0.414,0.36 -0.853,0.704 -1.305,1.023c-0.902,0.635 -1.861,1.175 -2.877,1.616c-0.507,0.22 -1.032,0.417 -1.563,0.586c-0.531,0.169 -1.067,0.309 -1.608,0.421c-1.082,0.225 -2.182,0.339 -3.302,0.339c-1.204,0 -2.392,-0.132 -3.565,-0.396c-0.587,-0.132 -1.162,-0.296 -1.724,-0.489c-0.566,-0.195 -1.119,-0.42 -1.659,-0.676c-0.532,-0.252 -1.051,-0.533 -1.557,-0.844c-0.515,-0.316 -1.006,-0.658 -1.475,-1.023c-0.928,-0.723 -1.766,-1.536 -2.512,-2.435c-1.334,-1.606 -2.276,-3.361 -2.885,-5.153c-0.609,-1.792 -0.863,-3.537 -0.863,-5.224l0,-5.02m-118.119,219.962l32.48,0l0,-5.02c0,-0.893 -0.073,-1.808 -0.233,-2.744l-0.017,-0.098c-0.085,-0.479 -0.193,-0.964 -0.328,-1.453c-0.119,-0.434 -0.258,-0.868 -0.416,-1.299l-0.058,-0.155c-0.361,-0.953 -0.818,-1.893 -1.386,-2.809c-0.141,-0.227 -0.289,-0.454 -0.443,-0.676c-0.153,-0.222 -0.312,-0.44 -0.476,-0.654c-0.291,-0.379 -0.599,-0.746 -0.925,-1.101l-0.124,-0.134c-0.371,-0.394 -0.763,-0.773 -1.179,-1.134c-0.414,-0.36 -0.853,-0.704 -1.305,-1.023c-0.902,-0.635 -1.861,-1.175 -2.877,-1.616c-0.507,-0.22 -1.032,-0.417 -1.563,-0.586c-0.531,-0.169 -1.067,-0.309 -1.608,-0.421c-1.082,-0.225 -2.182,-0.339 -3.302,-0.339c-1.204,0 -2.392,0.132 -3.565,0.396c-0.587,0.132 -1.162,0.296 -1.724,0.489c-0.566,0.195 -1.119,0.42 -1.659,0.676c-0.532,0.252 -1.051,0.533 -1.557,0.844c-0.515,0.316 -1.006,0.658 -1.475,1.023c-0.928,0.723 -1.766,1.536 -2.512,2.435c-1.334,1.606 -2.276,3.361 -2.885,5.153c-0.609,1.792 -0.863,3.537 -0.863,5.224l0,5.02m59.064,0l32.48,0l0,-5.02c0,-0.893 -0.073,-1.808 -0.233,-2.744l-0.017,-0.098c-0.085,-0.479 -0.193,-0.964 -0.328,-1.453c-0.119,-0.434 -0.258,-0.868 -0.416,-1.299l-0.058,-0.155c-0.361,-0.953 -0.818,-1.893 -1.386,-2.809c-0.141,-0.227 -0.289,-0.454 -0.443,-0.676c-0.153,-0.222 -0.312,-0.44 -0.476,-0.654c-0.291,-0.379 -0.599,-0.746 -0.925,-1.101l-0.124,-0.134c-0.371,-0.394 -0.763,-0.773 -1.179,-1.134c-0.414,-0.36 -0.853,-0.704 -1.305,-1.023c-0.902,-0.635 -1.861,-1.175 -2.877,-1.616c-0.507,-0.22 -1.032,-0.417 -1.563,-0.586c-0.531,-0.169 -1.067,-0.309 -1.608,-0.421c-1.082,-0.225 -2.182,-0.339 -3.302,-0.339c-1.204,0 -2.392,0.132 -3.565,0.396c-0.587,0.132 -1.162,0.296 -1.724,0.489c-0.566,0.195 -1.119,0.42 -1.659,0.676c-0.532,0.252 -1.051,0.533 -1.557,0.844c-0.515,0.316 -1.006,0.658 -1.475,1.023c-0.928,0.723 -1.766,1.536 -2.512,2.435c-1.334,1.606 -2.276,3.361 -2.885,5.153c-0.609,1.792 -0.863,3.537 -0.863,5.224l0,5.02m59.049,0l32.48,0l0,-5.02c0,-0.893 -0.073,-1.808 -0.233,-2.744l-0.017,-0.098c-0.085,-0.479 -0.193,-0.964 -0.328,-1.453c-0.119,-0.434 -0.258,-0.868 -0.416,-1.299l-0.058,-0.155c-0.361,-0.953 -0.818,-1.893 -1.386,-2.809c-0.141,-0.227 -0.289,-0.454 -0.443,-0.676c-0.153,-0.222 -0.312,-0.44 -0.476,-0.654c-0.291,-0.379 -0.599,-0.746 -0.925,-1.101l-0.124,-0.134c-0.371,-0.394 -0.763,-0.773 -1.179,-1.134c-0.414,-0.36 -0.853,-0.704 -1.305,-1.023c-0.902,-0.635 -1.861,-1.175 -2.877,-1.616c-0.507,-0.22 -1.032,-0.417 -1.563,-0.586c-0.531,-0.169 -1.067,-0.309 -1.608,-0.421c-1.082,-0.225 -2.182,-0.339 -3.302,-0.339c-1.204,0 -2.392,0.132 -3.565,0.396c-0.587,0.132 -1.162,0.296 -1.724,0.489c-0.566,0.195 -1.119,0.42 -1.659,0.676c-0.532,0.252 -1.051,0.533 -1.557,0.844c-0.515,0.316 -1.006,0.658 -1.475,1.023c-0.928,0.723 -1.766,1.536 -2.512,2.435c-1.334,1.606 -2.276,3.361 -2.885,5.153c-0.609,1.792 -0.863,3.537 -0.863,5.224l0,5.02"/></clipPath><g clip-path="url(#_clip6)"><rect x="44.47" y="45.572" width="207.015" height="220.029" style="fill:#e87108;"/></g><path d="M44.47,78.741l0,34.961l67.825,0c4.636,0 9.082,-1.842 12.36,-5.12c3.278,-3.278 5.12,-7.724 5.12,-12.36c-0,-4.636 -1.842,-9.082 -5.12,-12.36c-3.278,-3.278 -7.724,-5.12 -12.36,-5.12l-67.825,0m-0,59.388l0,34.961l67.825,0c4.636,0 9.082,-1.842 12.36,-5.12c3.278,-3.278 5.12,-7.724 5.12,-12.36c-0,-4.636 -1.842,-9.082 -5.12,-12.36c-3.278,-3.278 -7.724,-5.12 -12.36,-5.12l-67.825,0m-0,59.432l0,34.961l67.825,0c4.636,0 9.082,-1.842 12.36,-5.12c3.278,-3.278 5.12,-7.724 5.12,-12.36c-0,-4.636 -1.842,-9.082 -5.12,-12.36c-3.278,-3.278 -7.724,-5.12 -12.36,-5.12l-67.825,0m207.015,-118.843l0,34.961l-67.825,0c-4.636,0 -9.082,-1.842 -12.36,-5.12c-3.278,-3.278 -5.12,-7.724 -5.12,-12.36c0,-4.636 1.842,-9.082 5.12,-12.36c3.278,-3.278 7.724,-5.12 12.36,-5.12l67.825,0m0,59.388l0,34.961l-67.825,0c-4.636,0 -9.082,-1.842 -12.36,-5.12c-3.278,-3.278 -5.12,-7.724 -5.12,-12.36c0,-4.636 1.842,-9.082 5.12,-12.36c3.278,-3.278 7.724,-5.12 12.36,-5.12l67.825,0m0,59.432l0,34.961l-67.825,0c-4.636,0 -9.082,-1.842 -12.36,-5.12c-3.278,-3.278 -5.12,-7.724 -5.12,-12.36c0,-4.636 1.842,-9.082 5.12,-12.36c3.278,-3.278 7.724,-5.12 12.36,-5.12l67.825,0m-178.976,-151.901l32.48,0l0,5.02c0,0.893 -0.073,1.808 -0.233,2.744l-0.017,0.098c-0.085,0.479 -0.193,0.964 -0.328,1.453c-0.119,0.434 -0.258,0.868 -0.416,1.299l-0.058,0.155c-0.361,0.953 -0.818,1.893 -1.386,2.809c-0.141,0.227 -0.289,0.454 -0.443,0.676c-0.153,0.222 -0.312,0.44 -0.476,0.654c-0.291,0.379 -0.599,0.746 -0.925,1.101l-0.124,0.134c-0.371,0.394 -0.763,0.773 -1.179,1.134c-0.414,0.36 -0.853,0.704 -1.305,1.023c-0.902,0.635 -1.861,1.175 -2.877,1.616c-0.507,0.22 -1.032,0.417 -1.563,0.586c-0.531,0.169 -1.067,0.309 -1.608,0.421c-1.082,0.225 -2.182,0.339 -3.302,0.339c-1.204,0 -2.392,-0.132 -3.565,-0.396c-0.587,-0.132 -1.162,-0.296 -1.724,-0.489c-0.566,-0.195 -1.119,-0.42 -1.659,-0.676c-0.532,-0.252 -1.051,-0.533 -1.557,-0.844c-0.515,-0.316 -1.006,-0.658 -1.475,-1.023c-0.928,-0.723 -1.766,-1.536 -2.512,-2.435c-1.334,-1.606 -2.276,-3.361 -2.885,-5.153c-0.609,-1.792 -0.863,-3.537 -0.863,-5.224l0,-5.02m59.064,0l32.48,0l0,5.02c0,0.893 -0.073,1.808 -0.233,2.744l-0.017,0.098c-0.085,0.479 -0.193,0.964 -0.328,1.453c-0.119,0.434 -0.258,0.868 -0.416,1.299l-0.058,0.155c-0.361,0.953 -0.818,1.893 -1.386,2.809c-0.141,0.227 -0.289,0.454 -0.443,0.676c-0.153,0.222 -0.312,0.44 -0.476,0.654c-0.291,0.379 -0.599,0.746 -0.925,1.101l-0.124,0.134c-0.371,0.394 -0.763,0.773 -1.179,1.134c-0.414,0.36 -0.853,0.704 -1.305,1.023c-0.902,0.635 -1.861,1.175 -2.877,1.616c-0.507,0.22 -1.032,0.417 -1.563,0.586c-0.531,0.169 -1.067,0.309 -1.608,0.421c-1.082,0.225 -2.182,0.339 -3.302,0.339c-1.204,0 -2.392,-0.132 -3.565,-0.396c-0.587,-0.132 -1.162,-0.296 -1.724,-0.489c-0.566,-0.195 -1.119,-0.42 -1.659,-0.676c-0.532,-0.252 -1.051,-0.533 -1.557,-0.844c-0.515,-0.316 -1.006,-0.658 -1.475,-1.023c-0.928,-0.723 -1.766,-1.536 -2.512,-2.435c-1.334,-1.606 -2.276,-3.361 -2.885,-5.153c-0.609,-1.792 -0.863,-3.537 -0.863,-5.224l0,-5.02m59.055,0l32.48,0l0,5.02c0,0.893 -0.073,1.808 -0.233,2.744l-0.017,0.098c-0.085,0.479 -0.193,0.964 -0.328,1.453c-0.119,0.434 -0.258,0.868 -0.416,1.299l-0.058,0.155c-0.361,0.953 -0.818,1.893 -1.386,2.809c-0.141,0.227 -0.289,0.454 -0.443,0.676c-0.153,0.222 -0.312,0.44 -0.476,0.654c-0.291,0.379 -0.599,0.746 -0.925,1.101l-0.124,0.134c-0.371,0.394 -0.763,0.773 -1.179,1.134c-0.414,0.36 -0.853,0.704 -1.305,1.023c-0.902,0.635 -1.861,1.175 -2.877,1.616c-0.507,0.22 -1.032,0.417 -1.563,0.586c-0.531,0.169 -1.067,0.309 -1.608,0.421c-1.082,0.225 -2.182,0.339 -3.302,0.339c-1.204,0 -2.392,-0.132 -3.565,-0.396c-0.587,-0.132 -1.162,-0.296 -1.724,-0.489c-0.566,-0.195 -1.119,-0.42 -1.659,-0.676c-0.532,-0.252 -1.051,-0.533 -1.557,-0.844c-0.515,-0.316 -1.006,-0.658 -1.475,-1.023c-0.928,-0.723 -1.766,-1.536 -2.512,-2.435c-1.334,-1.606 -2.276,-3.361 -2.885,-5.153c-0.609,-1.792 -0.863,-3.537 -0.863,-5.224l0,-5.02m-118.119,219.962l32.48,0l0,-5.02c0,-0.893 -0.073,-1.808 -0.233,-2.744l-0.017,-0.098c-0.085,-0.479 -0.193,-0.964 -0.328,-1.453c-0.119,-0.434 -0.258,-0.868 -0.416,-1.299l-0.058,-0.155c-0.361,-0.953 -0.818,-1.893 -1.386,-2.809c-0.141,-0.227 -0.289,-0.454 -0.443,-0.676c-0.153,-0.222 -0.312,-0.44 -0.476,-0.654c-0.291,-0.379 -0.599,-0.746 -0.925,-1.101l-0.124,-0.134c-0.371,-0.394 -0.763,-0.773 -1.179,-1.134c-0.414,-0.36 -0.853,-0.704 -1.305,-1.023c-0.902,-0.635 -1.861,-1.175 -2.877,-1.616c-0.507,-0.22 -1.032,-0.417 -1.563,-0.586c-0.531,-0.169 -1.067,-0.309 -1.608,-0.421c-1.082,-0.225 -2.182,-0.339 -3.302,-0.339c-1.204,0 -2.392,0.132 -3.565,0.396c-0.587,0.132 -1.162,0.296 -1.724,0.489c-0.566,0.195 -1.119,0.42 -1.659,0.676c-0.532,0.252 -1.051,0.533 -1.557,0.844c-0.515,0.316 -1.006,0.658 -1.475,1.023c-0.928,0.723 -1.766,1.536 -2.512,2.435c-1.334,1.606 -2.276,3.361 -2.885,5.153c-0.609,1.792 -0.863,3.537 -0.863,5.224l0,5.02m59.064,0l32.48,0l0,-5.02c0,-0.893 -0.073,-1.808 -0.233,-2.744l-0.017,-0.098c-0.085,-0.479 -0.193,-0.964 -0.328,-1.453c-0.119,-0.434 -0.258,-0.868 -0.416,-1.299l-0.058,-0.155c-0.361,-0.953 -0.818,-1.893 -1.386,-2.809c-0.141,-0.227 -0.289,-0.454 -0.443,-0.676c-0.153,-0.222 -0.312,-0.44 -0.476,-0.654c-0.291,-0.379 -0.599,-0.746 -0.925,-1.101l-0.124,-0.134c-0.371,-0.394 -0.763,-0.773 -1.179,-1.134c-0.414,-0.36 -0.853,-0.704 -1.305,-1.023c-0.902,-0.635 -1.861,-1.175 -2.877,-1.616c-0.507,-0.22 -1.032,-0.417 -1.563,-0.586c-0.531,-0.169 -1.067,-0.309 -1.608,-0.421c-1.082,-0.225 -2.182,-0.339 -3.302,-0.339c-1.204,0 -2.392,0.132 -3.565,0.396c-0.587,0.132 -1.162,0.296 -1.724,0.489c-0.566,0.195 -1.119,0.42 -1.659,0.676c-0.532,0.252 -1.051,0.533 -1.557,0.844c-0.515,0.316 -1.006,0.658 -1.475,1.023c-0.928,0.723 -1.766,1.536 -2.512,2.435c-1.334,1.606 -2.276,3.361 -2.885,5.153c-0.609,1.792 -0.863,3.537 -0.863,5.224l0,5.02m59.049,0l32.48,0l0,-5.02c0,-0.893 -0.073,-1.808 -0.233,-2.744l-0.017,-0.098c-0.085,-0.479 -0.193,-0.964 -0.328,-1.453c-0.119,-0.434 -0.258,-0.868 -0.416,-1.299l-0.058,-0.155c-0.361,-0.953 -0.818,-1.893 -1.386,-2.809c-0.141,-0.227 -0.289,-0.454 -0.443,-0.676c-0.153,-0.222 -0.312,-0.44 -0.476,-0.654c-0.291,-0.379 -0.599,-0.746 -0.925,-1.101l-0.124,-0.134c-0.371,-0.394 -0.763,-0.773 -1.179,-1.134c-0.414,-0.36 -0.853,-0.704 -1.305,-1.023c-0.902,-0.635 -1.861,-1.175 -2.877,-1.616c-0.507,-0.22 -1.032,-0.417 -1.563,-0.586c-0.531,-0.169 -1.067,-0.309 -1.608,-0.421c-1.082,-0.225 -2.182,-0.339 -3.302,-0.339c-1.204,0 -2.392,0.132 -3.565,0.396c-0.587,0.132 -1.162,0.296 -1.724,0.489c-0.566,0.195 -1.119,0.42 -1.659,0.676c-0.532,0.252 -1.051,0.533 -1.557,0.844c-0.515,0.316 -1.006,0.658 -1.475,1.023c-0.928,0.723 -1.766,1.536 -2.512,2.435c-1.334,1.606 -2.276,3.361 -2.885,5.153c-0.609,1.792 -0.863,3.537 -0.863,5.224l0,5.02" style="fill:none;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><g><rect x="29.977" y="78.692" width="14.493" height="34.987" style="fill:#4d4d4d;"/><path d="M29.977,78.738l0,34.963c-1.633,0 -2.954,1.321 -2.954,2.954l85.275,0c11.288,0 20.433,-9.15 20.433,-20.433c0,-11.287 -9.146,-20.433 -20.433,-20.433l-85.275,0c-0,1.629 1.321,2.95 2.954,2.95l82.321,0c9.654,0 17.483,7.829 17.483,17.483c0,9.654 -7.829,17.479 -17.483,17.479l-82.321,0" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M29.977,78.738l0,34.963c-1.633,0 -2.954,1.321 -2.954,2.954l0,-40.867c0,1.629 1.321,2.95 2.954,2.95" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/></g><g><rect x="29.977" y="138.117" width="14.493" height="34.987" style="fill:#4d4d4d;"/><path d="M29.977,138.127l0,34.963c-1.633,0 -2.954,1.321 -2.954,2.954l85.275,0c11.288,0 20.433,-9.15 20.433,-20.433c0,-11.287 -9.146,-20.433 -20.433,-20.433l-85.275,0c-0,1.629 1.321,2.95 2.954,2.95l82.321,0c9.654,0 17.483,7.829 17.483,17.483c0,9.654 -7.829,17.479 -17.483,17.479l-82.321,0" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M29.977,138.127l0,34.963c-1.633,0 -2.954,1.321 -2.954,2.954l0,-40.867c0,1.629 1.321,2.95 2.954,2.95" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/></g><g><rect x="29.977" y="197.549" width="14.493" height="34.987" style="fill:#4d4d4d;"/><path d="M29.977,197.559l0,34.963c-1.633,0 -2.954,1.321 -2.954,2.954l85.275,0c11.288,0 20.433,-9.15 20.433,-20.433c0,-11.287 -9.146,-20.433 -20.433,-20.433l-85.275,0c-0,1.629 1.321,2.95 2.954,2.95l82.321,0c9.654,0 17.483,7.829 17.483,17.483c0,9.654 -7.829,17.479 -17.483,17.479l-82.321,0" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M29.977,197.559l0,34.963c-1.633,0 -2.954,1.321 -2.954,2.954l0,-40.867c0,1.629 1.321,2.95 2.954,2.95" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/></g><g><rect x="251.485" y="78.728" width="14.493" height="34.987" style="fill:#4d4d4d;"/><path d="M265.983,113.705l0,-34.963c1.633,0 2.954,-1.321 2.954,-2.954l-85.275,0c-11.287,0 -20.433,9.15 -20.433,20.433c0,11.287 9.146,20.433 20.433,20.433l85.275,-0c0,-1.629 -1.321,-2.95 -2.954,-2.95l-82.321,0c-9.654,0 -17.483,-7.829 -17.483,-17.483c0,-9.654 7.829,-17.479 17.483,-17.479l82.321,-0" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M265.983,113.705l0,-34.963c1.633,0 2.954,-1.321 2.954,-2.954l0,40.867c0,-1.629 -1.321,-2.95 -2.954,-2.95" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/></g><g><rect x="251.485" y="138.093" width="14.493" height="34.987" style="fill:#4d4d4d;"/><path d="M265.983,173.092l0,-34.963c1.633,0 2.954,-1.321 2.954,-2.954l-85.275,0c-11.287,0 -20.433,9.15 -20.433,20.433c0,11.287 9.146,20.433 20.433,20.433l85.275,-0c0,-1.629 -1.321,-2.95 -2.954,-2.95l-82.321,0c-9.654,0 -17.483,-7.829 -17.483,-17.483c0,-9.654 7.829,-17.479 17.483,-17.479l82.321,0" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M265.983,173.092l0,-34.963c1.633,0 2.954,-1.321 2.954,-2.954l0,40.867c0,-1.629 -1.321,-2.95 -2.954,-2.95" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/></g><g><rect x="251.485" y="197.549" width="14.493" height="34.987" style="fill:#4d4d4d;"/><path d="M265.989,232.526l0,-34.963c1.633,0 2.954,-1.321 2.954,-2.954l-85.275,0c-11.287,0 -20.433,9.15 -20.433,20.433c0,11.287 9.146,20.433 20.433,20.433l85.275,-0c0,-1.629 -1.321,-2.95 -2.954,-2.95l-82.321,0c-9.654,0 -17.483,-7.829 -17.483,-17.483c0,-9.654 7.829,-17.479 17.483,-17.479l82.321,0" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M265.989,232.526l0,-34.963c1.633,0 2.954,-1.321 2.954,-2.954l0,40.867c0,-1.629 -1.321,-2.95 -2.954,-2.95" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/></g><g><rect x="72.445" y="30.911" width="32.587" height="14.661" style="fill:#4d4d4d;"/><path d="M72.51,31.315l0,19.337c0,1.688 0.254,3.429 0.867,5.225c0.608,1.792 1.55,3.546 2.883,5.15c0.746,0.9 1.583,1.712 2.512,2.438c0.467,0.362 0.958,0.704 1.475,1.021c0.504,0.313 1.025,0.592 1.554,0.846c0.542,0.254 1.096,0.479 1.662,0.675c0.558,0.192 1.138,0.358 1.721,0.487c1.175,0.267 2.363,0.4 3.567,0.4c1.121,0 2.221,-0.117 3.304,-0.342c0.537,-0.113 1.075,-0.254 1.608,-0.421c0.529,-0.167 1.054,-0.367 1.562,-0.588c1.017,-0.438 1.975,-0.979 2.875,-1.612c0.454,-0.321 0.892,-0.663 1.304,-1.025c0.417,-0.358 0.808,-0.737 1.179,-1.133l0.125,-0.133c0.325,-0.354 0.633,-0.721 0.925,-1.1c0.167,-0.217 0.325,-0.433 0.475,-0.654c0.154,-0.221 0.304,-0.45 0.446,-0.675c0.567,-0.917 1.025,-1.858 1.383,-2.808l0.058,-0.158c0.158,-0.429 0.296,-0.863 0.417,-1.296c0.133,-0.492 0.242,-0.975 0.329,-1.454l0.017,-0.1c0.158,-0.933 0.233,-1.85 0.233,-2.742l0,-19.562m0,0c0,-0.15 -0.146,-0.221 -0.438,-0.221l-28.296,0c-0.804,0 -1.479,0.029 -2.033,0.062l-0.738,0.058l-0.537,0.05c-0.296,0.033 -0.442,0.125 -0.442,0.275m-3.246,-2.925l0,20.629c0,1.087 0.088,2.192 0.267,3.304c0.183,1.113 0.463,2.237 0.85,3.367c0.387,1.125 0.879,2.229 1.475,3.3c0.3,0.537 0.625,1.067 0.983,1.583c0.354,0.521 0.738,1.033 1.15,1.525c0.867,1.113 1.838,2.125 2.921,3.033c1.083,0.904 2.296,1.708 3.563,2.354c2.533,1.296 5.387,2.004 8.279,2.004c1.329,0 2.629,-0.146 3.904,-0.429l0.129,-0.029c0.596,-0.133 1.188,-0.3 1.771,-0.5c0.629,-0.212 1.25,-0.462 1.846,-0.737l0.225,-0.104c1.121,-0.542 2.179,-1.188 3.175,-1.933c0.537,-0.404 1.054,-0.838 1.542,-1.288c0.492,-0.458 0.958,-0.933 1.396,-1.429l0.217,-0.25c0.358,-0.425 0.7,-0.858 1.021,-1.308c0.196,-0.271 0.383,-0.546 0.563,-0.825c0.183,-0.279 0.358,-0.562 0.525,-0.85l0.146,-0.254c0.604,-1.075 1.096,-2.171 1.492,-3.288l0.071,-0.2c0.183,-0.538 0.35,-1.087 0.488,-1.633c0.158,-0.613 0.287,-1.225 0.387,-1.829l0.017,-0.108c0.192,-1.175 0.279,-2.338 0.279,-3.475l0,-20.867m0.003,0l-32.826,-0c-2.575,-0.005 -3.896,0.094 -5.856,0.225" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M69.264,28.377c1.959,-0.131 3.281,-0.23 5.856,-0.225l32.826,0l0,-0c-1.631,0 -2.953,1.315 -2.953,2.938c0,-0.15 -0.146,-0.221 -0.438,-0.221l-28.296,0c-0.804,0 -1.479,0.029 -2.033,0.062l-0.737,0.058l-0.538,0.05c-0.296,0.033 -0.442,0.125 -0.442,0.275l0.002,0c-0,-0.83 -0.353,-1.622 -0.972,-2.179c-0.619,-0.557 -1.446,-0.827 -2.276,-0.744" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/></g><g><rect x="131.52" y="31.091" width="32.587" height="14.481" style="fill:#4d4d4d;"/><path d="M128.62,28.153l0,20.867c0,1.171 0.096,2.367 0.296,3.575c0.1,0.604 0.225,1.212 0.383,1.825c0.142,0.542 0.304,1.092 0.492,1.633l0.067,0.2c0.396,1.121 0.888,2.217 1.488,3.279l0.142,0.25c0.329,0.567 0.688,1.125 1.079,1.671c0.325,0.454 0.671,0.896 1.029,1.321l0.217,0.25c0.804,0.913 1.692,1.754 2.671,2.517l0.25,0.196c0.533,0.4 1.092,0.779 1.662,1.121c0.496,0.3 1.008,0.575 1.529,0.825l0.221,0.104c0.596,0.279 1.208,0.525 1.837,0.737c0.583,0.196 1.179,0.367 1.779,0.504l0.133,0.033c1.283,0.283 2.592,0.429 3.917,0.429c1.329,0 2.629,-0.146 3.904,-0.429l0.129,-0.029c0.596,-0.133 1.188,-0.3 1.771,-0.5c0.629,-0.212 1.25,-0.462 1.846,-0.737l0.225,-0.104c1.121,-0.542 2.183,-1.188 3.175,-1.933c0.537,-0.404 1.054,-0.838 1.546,-1.288c0.492,-0.458 0.954,-0.933 1.392,-1.429l0.217,-0.25c0.358,-0.425 0.7,-0.858 1.025,-1.308c0.192,-0.271 0.379,-0.546 0.562,-0.825c0.179,-0.279 0.354,-0.562 0.521,-0.85l0.146,-0.254c0.604,-1.075 1.096,-2.171 1.492,-3.288l0.071,-0.2c0.188,-0.538 0.35,-1.087 0.492,-1.633c0.158,-0.613 0.283,-1.225 0.387,-1.829l0.017,-0.108c0.188,-1.175 0.279,-2.338 0.279,-3.475l0,-20.867m0,-0l-38.387,0m35.433,2.938c0,-0.15 -0.146,-0.221 -0.438,-0.221l-31.604,0c-0.296,0 -0.438,0.071 -0.438,0.221m0,0l0,19.562c0,0.925 0.075,1.871 0.25,2.838c0.083,0.475 0.192,0.958 0.325,1.446c0.117,0.433 0.254,0.867 0.413,1.3l0.058,0.154c0.342,0.9 0.762,1.783 1.279,2.637l0.1,0.163c0.279,0.45 0.583,0.892 0.913,1.325c0.292,0.383 0.604,0.754 0.929,1.112l0.125,0.133c0.742,0.792 1.567,1.512 2.471,2.15c0.454,0.321 0.925,0.621 1.408,0.892c0.45,0.254 0.913,0.487 1.383,0.696c0.538,0.238 1.088,0.446 1.65,0.625c0.529,0.171 1.075,0.312 1.621,0.425c1.087,0.229 2.192,0.346 3.312,0.346c1.121,0 2.221,-0.117 3.304,-0.342c0.542,-0.113 1.075,-0.254 1.608,-0.421c0.529,-0.167 1.054,-0.367 1.562,-0.588c1.017,-0.438 1.975,-0.979 2.875,-1.612c0.454,-0.321 0.892,-0.663 1.308,-1.025c0.413,-0.358 0.808,-0.737 1.179,-1.133l0.121,-0.133c0.329,-0.354 0.638,-0.721 0.925,-1.1c0.167,-0.217 0.325,-0.433 0.479,-0.654c0.15,-0.221 0.3,-0.45 0.442,-0.675c0.567,-0.917 1.025,-1.858 1.387,-2.808l0.054,-0.158c0.158,-0.429 0.3,-0.863 0.417,-1.296c0.133,-0.492 0.242,-0.975 0.329,-1.454l0.017,-0.1c0.158,-0.933 0.233,-1.85 0.233,-2.742l0,-19.562" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M164.054,31.091c0,-1.623 1.322,-2.938 2.953,-2.938l0,-0l-38.387,0l0,-0c1.631,0 2.953,1.315 2.953,2.938l0.001,0c0,-0.15 0.142,-0.221 0.438,-0.221l31.604,0c0.292,0 0.438,0.071 0.438,0.221" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:square;stroke-miterlimit:1.5;"/></g><g><rect x="190.722" y="31.001" width="32.587" height="14.661" style="fill:#4d4d4d;"/><path d="M223.111,31.315l0,19.337c0,1.688 -0.254,3.429 -0.867,5.225c-0.608,1.792 -1.55,3.546 -2.883,5.15c-0.746,0.9 -1.583,1.712 -2.512,2.438c-0.467,0.362 -0.958,0.704 -1.475,1.021c-0.504,0.313 -1.025,0.592 -1.554,0.846c-0.542,0.254 -1.096,0.479 -1.663,0.675c-0.558,0.192 -1.137,0.358 -1.721,0.487c-1.175,0.267 -2.363,0.4 -3.567,0.4c-1.121,0 -2.221,-0.117 -3.304,-0.342c-0.537,-0.113 -1.075,-0.254 -1.608,-0.421c-0.529,-0.167 -1.054,-0.367 -1.562,-0.588c-1.017,-0.438 -1.975,-0.979 -2.875,-1.612c-0.454,-0.321 -0.892,-0.663 -1.304,-1.025c-0.417,-0.358 -0.808,-0.737 -1.179,-1.133l-0.125,-0.133c-0.325,-0.354 -0.633,-0.721 -0.925,-1.1c-0.167,-0.217 -0.325,-0.433 -0.475,-0.654c-0.154,-0.221 -0.304,-0.45 -0.446,-0.675c-0.567,-0.917 -1.025,-1.858 -1.383,-2.808l-0.058,-0.158c-0.158,-0.429 -0.296,-0.863 -0.417,-1.296c-0.133,-0.492 -0.242,-0.975 -0.329,-1.454l-0.017,-0.1c-0.158,-0.933 -0.233,-1.85 -0.233,-2.742l0,-19.562m0,0c0,-0.15 0.146,-0.221 0.438,-0.221l28.296,0c0.804,0 1.479,0.029 2.033,0.062l0.737,0.058l0.537,0.05c0.296,0.033 0.442,0.125 0.442,0.275m3.246,-2.925l0,20.629c0,1.087 -0.087,2.192 -0.267,3.304c-0.183,1.113 -0.463,2.237 -0.85,3.367c-0.387,1.125 -0.879,2.229 -1.475,3.3c-0.3,0.537 -0.625,1.067 -0.983,1.583c-0.354,0.521 -0.738,1.033 -1.15,1.525c-0.867,1.113 -1.838,2.125 -2.921,3.033c-1.083,0.904 -2.296,1.708 -3.562,2.354c-2.533,1.296 -5.387,2.004 -8.279,2.004c-1.329,0 -2.629,-0.146 -3.904,-0.429l-0.129,-0.029c-0.596,-0.133 -1.188,-0.3 -1.771,-0.5c-0.629,-0.212 -1.25,-0.462 -1.846,-0.737l-0.225,-0.104c-1.121,-0.542 -2.179,-1.188 -3.175,-1.933c-0.537,-0.404 -1.054,-0.838 -1.542,-1.288c-0.492,-0.458 -0.958,-0.933 -1.396,-1.429l-0.217,-0.25c-0.358,-0.425 -0.7,-0.858 -1.021,-1.308c-0.196,-0.271 -0.383,-0.546 -0.562,-0.825c-0.183,-0.279 -0.358,-0.562 -0.525,-0.85l-0.146,-0.254c-0.604,-1.075 -1.096,-2.171 -1.492,-3.288l-0.071,-0.2c-0.183,-0.538 -0.35,-1.087 -0.488,-1.633c-0.158,-0.613 -0.287,-1.225 -0.387,-1.829l-0.017,-0.108c-0.192,-1.175 -0.279,-2.338 -0.279,-3.475l0,-20.867m-0.003,0l32.826,-0c2.575,-0.005 3.896,0.094 5.856,0.225" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M226.357,28.377c-1.959,-0.131 -3.281,-0.23 -5.856,-0.225l-32.826,0l0,-0c1.631,0 2.953,1.315 2.953,2.938c0,-0.15 0.146,-0.221 0.438,-0.221l28.296,0c0.804,0 1.479,0.029 2.033,0.062l0.738,0.058l0.537,0.05c0.296,0.033 0.442,0.125 0.442,0.275l-0.002,0c0,-0.83 0.353,-1.622 0.972,-2.179c0.619,-0.557 1.446,-0.827 2.276,-0.744" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/></g><g><rect x="72.311" y="265.682" width="32.587" height="14.661" style="fill:#4d4d4d;"/><path d="M72.524,279.905l0,-19.338c0,-1.688 0.254,-3.429 0.867,-5.225c0.608,-1.792 1.55,-3.546 2.883,-5.15c0.746,-0.9 1.583,-1.712 2.513,-2.438c0.467,-0.362 0.958,-0.704 1.475,-1.021c0.504,-0.312 1.025,-0.592 1.554,-0.846c0.542,-0.254 1.096,-0.479 1.663,-0.675c0.558,-0.192 1.137,-0.358 1.721,-0.487c1.175,-0.267 2.363,-0.4 3.567,-0.4c1.121,0 2.221,0.117 3.304,0.342c0.537,0.113 1.075,0.254 1.608,0.421c0.529,0.167 1.054,0.367 1.562,0.588c1.017,0.438 1.975,0.979 2.875,1.613c0.454,0.321 0.892,0.662 1.304,1.025c0.417,0.358 0.808,0.738 1.179,1.133l0.125,0.133c0.325,0.354 0.633,0.721 0.925,1.1c0.167,0.217 0.325,0.433 0.475,0.654c0.154,0.221 0.304,0.45 0.446,0.675c0.567,0.917 1.025,1.858 1.383,2.808l0.058,0.158c0.158,0.429 0.296,0.862 0.417,1.296c0.133,0.492 0.242,0.975 0.329,1.454l0.017,0.1c0.158,0.933 0.233,1.85 0.233,2.742l0,19.562m0,0c0,0.15 -0.146,0.221 -0.438,0.221l-28.296,0c-0.804,0 -1.479,-0.029 -2.033,-0.062l-0.737,-0.058l-0.538,-0.05c-0.296,-0.033 -0.442,-0.125 -0.442,-0.275m-3.246,2.925l0,-20.629c0,-1.087 0.088,-2.192 0.267,-3.304c0.183,-1.112 0.463,-2.237 0.85,-3.367c0.387,-1.125 0.879,-2.229 1.475,-3.3c0.3,-0.538 0.625,-1.067 0.983,-1.583c0.354,-0.521 0.738,-1.033 1.15,-1.525c0.867,-1.113 1.838,-2.125 2.921,-3.033c1.083,-0.904 2.296,-1.708 3.562,-2.354c2.533,-1.296 5.387,-2.004 8.279,-2.004c1.329,0 2.629,0.146 3.904,0.429l0.129,0.029c0.596,0.133 1.188,0.3 1.771,0.5c0.629,0.213 1.25,0.463 1.846,0.738l0.225,0.104c1.121,0.542 2.179,1.188 3.175,1.933c0.537,0.404 1.054,0.838 1.542,1.287c0.492,0.458 0.958,0.933 1.396,1.429l0.217,0.25c0.358,0.425 0.7,0.858 1.021,1.308c0.196,0.271 0.383,0.546 0.562,0.825c0.183,0.279 0.358,0.562 0.525,0.85l0.146,0.254c0.604,1.075 1.096,2.171 1.492,3.287l0.071,0.2c0.183,0.537 0.35,1.088 0.487,1.633c0.158,0.613 0.288,1.225 0.387,1.829l0.017,0.108c0.192,1.175 0.279,2.337 0.279,3.475l0,20.867m0.003,0l-32.826,0c-2.575,0.005 -3.896,-0.094 -5.856,-0.225" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M69.278,282.843c1.959,0.131 3.281,0.23 5.856,0.225l32.826,-0l0,0c-1.631,0 -2.953,-1.315 -2.953,-2.938c0,0.15 -0.146,0.221 -0.438,0.221l-28.296,0c-0.804,0 -1.479,-0.029 -2.033,-0.062l-0.737,-0.058l-0.538,-0.05c-0.296,-0.033 -0.442,-0.125 -0.442,-0.275l0.002,0c-0,0.83 -0.353,1.622 -0.972,2.179c-0.619,0.557 -1.446,0.827 -2.276,0.744" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/></g><g><rect x="131.52" y="265.682" width="32.587" height="14.661" style="fill:#4d4d4d;"/><path d="M167.007,283.072l0,-20.867c0,-1.171 -0.096,-2.367 -0.296,-3.575c-0.1,-0.604 -0.225,-1.212 -0.383,-1.825c-0.142,-0.542 -0.304,-1.092 -0.492,-1.633l-0.067,-0.2c-0.396,-1.121 -0.888,-2.217 -1.488,-3.279l-0.142,-0.25c-0.329,-0.567 -0.688,-1.125 -1.079,-1.671c-0.325,-0.454 -0.671,-0.896 -1.029,-1.321l-0.217,-0.25c-0.804,-0.912 -1.692,-1.754 -2.671,-2.517l-0.25,-0.196c-0.533,-0.4 -1.092,-0.779 -1.662,-1.121c-0.496,-0.3 -1.008,-0.575 -1.529,-0.825l-0.221,-0.104c-0.596,-0.279 -1.208,-0.525 -1.837,-0.737c-0.583,-0.196 -1.179,-0.367 -1.779,-0.504l-0.133,-0.033c-1.283,-0.283 -2.592,-0.429 -3.917,-0.429c-1.329,0 -2.629,0.146 -3.904,0.429l-0.129,0.029c-0.596,0.133 -1.188,0.3 -1.771,0.5c-0.629,0.213 -1.25,0.463 -1.846,0.737l-0.225,0.104c-1.121,0.542 -2.183,1.188 -3.175,1.933c-0.537,0.404 -1.054,0.837 -1.546,1.287c-0.492,0.458 -0.954,0.933 -1.392,1.429l-0.217,0.25c-0.358,0.425 -0.7,0.858 -1.025,1.308c-0.192,0.271 -0.379,0.546 -0.562,0.825c-0.179,0.279 -0.354,0.562 -0.521,0.85l-0.146,0.254c-0.604,1.075 -1.096,2.171 -1.492,3.288l-0.071,0.2c-0.187,0.537 -0.35,1.087 -0.492,1.633c-0.158,0.613 -0.283,1.225 -0.388,1.829l-0.017,0.108c-0.188,1.175 -0.279,2.338 -0.279,3.475l0,20.867m0,0l38.387,-0m-35.433,-2.938c0,0.15 0.146,0.221 0.438,0.221l31.604,0c0.296,0 0.437,-0.071 0.437,-0.221m0,0l0,-19.562c0,-0.925 -0.075,-1.871 -0.25,-2.838c-0.083,-0.475 -0.192,-0.958 -0.325,-1.446c-0.117,-0.433 -0.254,-0.867 -0.412,-1.3l-0.058,-0.154c-0.342,-0.9 -0.762,-1.783 -1.279,-2.637l-0.1,-0.162c-0.279,-0.45 -0.583,-0.892 -0.913,-1.325c-0.292,-0.383 -0.604,-0.754 -0.929,-1.112l-0.125,-0.133c-0.742,-0.792 -1.567,-1.513 -2.471,-2.15c-0.454,-0.321 -0.925,-0.621 -1.408,-0.892c-0.45,-0.254 -0.912,-0.488 -1.383,-0.696c-0.538,-0.238 -1.088,-0.446 -1.65,-0.625c-0.529,-0.171 -1.075,-0.312 -1.621,-0.425c-1.088,-0.229 -2.192,-0.346 -3.312,-0.346c-1.121,0 -2.221,0.117 -3.304,0.342c-0.542,0.113 -1.075,0.254 -1.608,0.421c-0.529,0.167 -1.054,0.367 -1.562,0.587c-1.017,0.438 -1.975,0.979 -2.875,1.613c-0.454,0.321 -0.892,0.663 -1.308,1.025c-0.412,0.358 -0.808,0.737 -1.179,1.133l-0.121,0.133c-0.329,0.354 -0.638,0.721 -0.925,1.1c-0.167,0.217 -0.325,0.433 -0.479,0.654c-0.15,0.221 -0.3,0.45 -0.442,0.675c-0.567,0.917 -1.025,1.858 -1.387,2.808l-0.054,0.158c-0.158,0.429 -0.3,0.863 -0.417,1.296c-0.133,0.492 -0.242,0.975 -0.329,1.454l-0.017,0.1c-0.158,0.933 -0.233,1.85 -0.233,2.742l0,19.562" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M131.572,280.134c0,1.623 -1.322,2.938 -2.953,2.938l0,0l38.387,-0l0,0c-1.631,-0 -2.953,-1.315 -2.953,-2.938l-0.001,-0c0,0.15 -0.142,0.221 -0.437,0.221l-31.604,0c-0.292,0 -0.438,-0.071 -0.438,-0.221" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:square;stroke-miterlimit:1.5;"/></g><g><rect x="190.722" y="265.682" width="32.587" height="14.661" style="fill:#4d4d4d;"/><path d="M223.111,279.909l0,-19.338c0,-1.688 -0.254,-3.429 -0.867,-5.225c-0.608,-1.792 -1.55,-3.546 -2.883,-5.15c-0.746,-0.9 -1.583,-1.712 -2.512,-2.438c-0.467,-0.362 -0.958,-0.704 -1.475,-1.021c-0.504,-0.312 -1.025,-0.592 -1.554,-0.846c-0.542,-0.254 -1.096,-0.479 -1.663,-0.675c-0.558,-0.192 -1.137,-0.358 -1.721,-0.487c-1.175,-0.267 -2.363,-0.4 -3.567,-0.4c-1.121,0 -2.221,0.117 -3.304,0.342c-0.537,0.113 -1.075,0.254 -1.608,0.421c-0.529,0.167 -1.054,0.367 -1.562,0.588c-1.017,0.438 -1.975,0.979 -2.875,1.613c-0.454,0.321 -0.892,0.662 -1.304,1.025c-0.417,0.358 -0.808,0.738 -1.179,1.133l-0.125,0.133c-0.325,0.354 -0.633,0.721 -0.925,1.1c-0.167,0.217 -0.325,0.433 -0.475,0.654c-0.154,0.221 -0.304,0.45 -0.446,0.675c-0.567,0.917 -1.025,1.858 -1.383,2.808l-0.058,0.158c-0.158,0.429 -0.296,0.862 -0.417,1.296c-0.133,0.492 -0.242,0.975 -0.329,1.454l-0.017,0.1c-0.158,0.933 -0.233,1.85 -0.233,2.742l0,19.562m0,0c0,0.15 0.146,0.221 0.438,0.221l28.296,0c0.804,0 1.479,-0.029 2.033,-0.062l0.737,-0.058l0.537,-0.05c0.296,-0.033 0.442,-0.125 0.442,-0.275m3.246,2.925l0,-20.629c0,-1.087 -0.087,-2.192 -0.267,-3.304c-0.183,-1.113 -0.463,-2.238 -0.85,-3.367c-0.387,-1.125 -0.879,-2.229 -1.475,-3.3c-0.3,-0.538 -0.625,-1.067 -0.983,-1.583c-0.354,-0.521 -0.738,-1.033 -1.15,-1.525c-0.867,-1.113 -1.838,-2.125 -2.921,-3.033c-1.083,-0.904 -2.296,-1.708 -3.562,-2.354c-2.533,-1.296 -5.387,-2.004 -8.279,-2.004c-1.329,0 -2.629,0.146 -3.904,0.429l-0.129,0.029c-0.596,0.133 -1.188,0.3 -1.771,0.5c-0.629,0.213 -1.25,0.463 -1.846,0.738l-0.225,0.104c-1.121,0.542 -2.179,1.188 -3.175,1.933c-0.537,0.404 -1.054,0.838 -1.542,1.287c-0.492,0.458 -0.958,0.933 -1.396,1.429l-0.217,0.25c-0.358,0.425 -0.7,0.858 -1.021,1.308c-0.196,0.271 -0.383,0.546 -0.562,0.825c-0.183,0.279 -0.358,0.562 -0.525,0.85l-0.146,0.254c-0.604,1.075 -1.096,2.171 -1.492,3.287l-0.071,0.2c-0.183,0.537 -0.35,1.088 -0.488,1.633c-0.158,0.613 -0.287,1.225 -0.387,1.829l-0.017,0.108c-0.192,1.175 -0.279,2.337 -0.279,3.475l0,20.867m-0.003,0l32.826,0c2.575,0.005 3.896,-0.094 5.856,-0.225" style="fill:#666;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/><path d="M226.356,282.847c-1.959,0.131 -3.281,0.23 -5.856,0.225l-32.826,-0l0,0c1.631,0 2.953,-1.315 2.953,-2.938c0,0.15 0.146,0.221 0.438,0.221l28.296,0c0.804,0 1.479,-0.029 2.033,-0.062l0.738,-0.058l0.537,-0.05c0.296,-0.033 0.442,-0.125 0.442,-0.275l-0.002,0c0,0.83 0.353,1.622 0.972,2.179c0.619,0.557 1.446,0.827 2.276,0.744" style="fill:#333;stroke:#000;stroke-width:0.21px;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:2;"/></g></g></g><defs><linearGradient id="_Linear1" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="matrix(0,-99.435812,99.208333,0,147.813337,382.381054)"><stop offset="0" style="stop-color:#848484;stop-opacity:1"/><stop offset="1" style="stop-color:#595a5a;stop-opacity:1"/></linearGradient><image id="_Image3" width="280px" height="147px" xlink:href="data:image/jpeg;base64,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"/><image id="_Image5" width="242px" height="255px" xlink:href="data:image/jpeg;base64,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"/></defs></svg>
    `;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    pxsim.NXT_TOUCH_SENSOR_SVG = `
    <svg width="100%" height="100%" viewBox="0 0 296 388" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" xmlns:affinity="https://www.affinity.studio/" style="fill-rule:evenodd;clip-rule:evenodd;stroke-miterlimit:10;"><rect id="Artboard1" x="0" y="0" width="295.292" height="387.363" style="fill:none;"/><g id="sensor"><rect id="leg" x="100.583" y="283.173" width="94.5" height="99.208" style="fill:url(#_Linear1);"/><g id="cover"><clipPath id="_clip2"><path id="curve" d="M268.875,75.298c0,-26.083 -21.167,-47.25 -47.25,-47.25l-147.625,-0c-26.083,0 -47.25,21.167 -47.25,47.25l-0,80.333l-15.958,0c-1.625,0 -2.958,-1.333 -2.958,-2.958l0,-77.375c-0,-36.542 29.625,-66.125 66.167,-66.125l147.625,0c36.542,0 66.125,29.625 66.125,66.125l0,77.375c0,1.625 -1.333,2.958 -2.958,2.958l-15.958,0l0,-80.333l0.042,-0Z" clip-rule="nonzero"/></clipPath><g clip-path="url(#_clip2)"><use xlink:href="#_Image3" x="7.833" y="9.173" width="280px" height="147px"/></g><path id="curve-shadow" d="M268.875,155.631l0,-80.333c0,-26.083 -21.167,-47.25 -47.25,-47.25l-147.625,-0c-26.083,0 -47.25,21.167 -47.25,47.25l-0,80.333" style="fill:none;fill-rule:nonzero;stroke:#000;stroke-width:4.17px;"/></g><clipPath id="_clip4"><path id="box" d="M221.625,28.048c26.078,0 47.25,21.172 47.25,47.25l0,160.625c0,26.078 -21.172,47.25 -47.25,47.25l-147.625,0c-26.078,0 -47.25,-21.172 -47.25,-47.25l0,-160.625c0,-26.078 21.172,-47.25 47.25,-47.25l147.625,-0Z"/></clipPath><g clip-path="url(#_clip4)"><use xlink:href="#_Image5" x="26.75" y="28.048" width="242px" height="255px"/></g><g id="touch-pad"><g id="pad"><path d="M147.667,270.006c-5.75,0 -10.417,-4.667 -10.417,-10.417l0,-41.25c-26.625,-4.417 -47.833,-25.667 -52.292,-52.292l-34.75,0c-5.75,0 -10.417,-4.667 -10.417,-10.417c0,-5.75 4.667,-10.417 10.417,-10.417l34.75,0c4.417,-26.625 25.667,-47.833 52.292,-52.292l0,-41.25c0,-5.75 4.667,-10.417 10.417,-10.417c5.75,0 10.458,4.667 10.458,10.417l0,41.25c26.625,4.417 47.833,25.667 52.292,52.292l34.75,0c5.75,0 10.417,4.667 10.417,10.417c0,5.75 -4.667,10.417 -10.417,10.417l-34.75,0c-4.417,26.625 -25.625,47.833 -52.292,52.292l0,41.25c0,5.75 -4.667,10.417 -10.458,10.417Z" style="fill:url(#_Radial6);fill-rule:nonzero;"/><path d="M147.667,275.214c-8.625,0 -15.625,-7 -15.625,-15.625l0.001,-36.982c-25.308,-5.929 -45.386,-26.039 -51.346,-51.351l-30.488,0c-8.625,0 -15.625,-7 -15.625,-15.625c0,-8.625 7,-15.625 15.625,-15.625l30.482,0.001c5.929,-25.308 26.039,-45.386 51.351,-51.346l-0,-36.988c0,-8.625 7,-15.625 15.625,-15.625c8.619,0 15.667,7.006 15.667,15.625l-0.001,36.982c25.308,5.929 45.386,26.039 51.346,51.351l30.488,0c8.625,0 15.625,7 15.625,15.625c0,8.625 -7,15.625 -15.625,15.625l-30.482,-0c-5.926,25.31 -26.004,45.389 -51.351,51.347l0,36.987c0,8.619 -6.985,15.625 -15.667,15.625Zm-0,-5.208c5.792,0 10.458,-4.667 10.458,-10.417l0,-41.25c26.667,-4.458 47.875,-25.667 52.292,-52.292l34.75,0c5.75,0 10.417,-4.667 10.417,-10.417c0,-5.75 -4.667,-10.417 -10.417,-10.417l-34.75,0c-4.458,-26.625 -25.667,-47.875 -52.292,-52.292l0,-41.25c0,-5.75 -4.708,-10.417 -10.458,-10.417c-5.75,0 -10.417,4.667 -10.417,10.417l0,41.25c-26.625,4.458 -47.875,25.667 -52.292,52.292l-34.75,0c-5.75,0 -10.417,4.667 -10.417,10.417c0,5.75 4.667,10.417 10.417,10.417l34.75,0c4.458,26.625 25.667,47.875 52.292,52.292l0,41.25c0,5.75 4.667,10.417 10.417,10.417Z"/></g><path id="panel-right" d="M186.467,145.214l58.7,0c5.75,0 10.417,4.667 10.417,10.417c0,5.75 -4.667,10.417 -10.417,10.417l-58.7,0c0.891,-3.323 1.366,-6.815 1.366,-10.417c0,-3.602 -0.475,-7.094 -1.366,-10.417Z" style="fill:url(#_Linear7);"/><path id="panel-right1" affinity:id="panel-right" d="M108.908,166.048l-58.7,0c-5.75,0 -10.417,-4.667 -10.417,-10.417c0,-5.75 4.667,-10.417 10.417,-10.417l58.7,-0c-0.891,3.323 -1.366,6.815 -1.366,10.417c0,3.602 0.475,7.094 1.366,10.417Z" style="fill:url(#_Linear8);"/><path id="panel-bottom" d="M158.125,194.42l0,65.566c0,5.531 -4.667,10.02 -10.458,10.02c-5.75,0 -10.417,-4.489 -10.417,-10.02l0,-65.555c3.323,0.891 6.815,1.366 10.417,1.366c3.617,0 7.123,-0.479 10.458,-1.377Z" style="fill:url(#_Linear9);"/><path id="panel-top" d="M137.375,116.842l-0,-65.566c0,-5.531 4.667,-10.02 10.458,-10.02c5.75,0 10.417,4.489 10.417,10.02l0,65.555c-3.323,-0.891 -6.815,-1.366 -10.417,-1.366c-3.617,0 -7.123,0.479 -10.458,1.377Z" style="fill:url(#_Linear10);"/><circle id="ellipse" cx="147.667" cy="155.631" r="40.167" style="fill:url(#_Radial11);"/><path id="axle-hole" d="M157.292,128.339l0,17.625l17.625,0c2.208,6.25 2.208,13.042 0,19.292l-17.625,0l0,17.625c-6.333,2.25 -13.292,2.208 -19.625,-0.125l0,-17.5l-17.292,0c-2.208,-6.25 -2.208,-13.042 0,-19.292l17.625,0l0,-17.625c6.25,-2.208 13.042,-2.208 19.292,0Z" style="fill:url(#_Radial12);fill-rule:nonzero;"/></g><path id="touch-pad-shadow" d="M147.667,270.006c-5.75,0 -10.417,-4.667 -10.417,-10.417l0,-41.25c-26.625,-4.417 -47.833,-25.667 -52.292,-52.292l-34.75,0c-5.75,0 -10.417,-4.667 -10.417,-10.417c0,-5.75 4.667,-10.417 10.417,-10.417l34.75,0c4.417,-26.625 25.667,-47.833 52.292,-52.292l0,-41.25c0,-5.75 4.667,-10.417 10.417,-10.417c5.75,0 10.458,4.667 10.458,10.417l0,41.25c26.625,4.417 47.833,25.667 52.292,52.292l34.75,0c5.75,0 10.417,4.667 10.417,10.417c0,5.75 -4.667,10.417 -10.417,10.417l-34.75,0c-4.417,26.625 -25.625,47.833 -52.292,52.292l0,41.25c0,5.75 -4.667,10.417 -10.458,10.417Z" style="fill:url(#_Radial13);fill-rule:nonzero;"/></g><defs><linearGradient id="_Linear1" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="matrix(0,-99.208333,99.208333,0,147.833333,382.381054)"><stop offset="0" style="stop-color:#848484;stop-opacity:1"/><stop offset="1" style="stop-color:#595a5a;stop-opacity:1"/></linearGradient><image id="_Image3" width="280px" height="147px" xlink:href="data:image/jpeg;base64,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"/><image id="_Image5" width="242px" height="255px" xlink:href="data:image/jpeg;base64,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"/><radialGradient id="_Radial6" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(111.208333,0,0,111.208333,147.666667,155.631054)"><stop offset="0" style="stop-color:#e87108;stop-opacity:1"/><stop offset="0.41" style="stop-color:#d36706;stop-opacity:1"/><stop offset="0.47" style="stop-color:#bf5d04;stop-opacity:1"/><stop offset="1" style="stop-color:#8d4700;stop-opacity:1"/></radialGradient><linearGradient id="_Linear7" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="matrix(67.75,-0.072925,0.072925,67.75,187.833333,155.683146)"><stop offset="0" style="stop-color:#e87108;stop-opacity:1"/><stop offset="1" style="stop-color:#8d4700;stop-opacity:1"/></linearGradient><linearGradient id="_Linear8" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="matrix(-67.75,0.072925,-0.072925,-67.75,107.541667,155.578962)"><stop offset="0" style="stop-color:#e87108;stop-opacity:1"/><stop offset="1" style="stop-color:#8d4700;stop-opacity:1"/></linearGradient><linearGradient id="_Linear9" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="matrix(-0.166667,74.208333,-74.208333,-0.166667,147.8125,195.797721)"><stop offset="0" style="stop-color:#e87108;stop-opacity:1"/><stop offset="1" style="stop-color:#8d4700;stop-opacity:1"/></linearGradient><linearGradient id="_Linear10" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="matrix(0.166667,-74.208333,74.208333,0.166667,147.6875,115.464388)"><stop offset="0" style="stop-color:#e87108;stop-opacity:1"/><stop offset="1" style="stop-color:#8d4700;stop-opacity:1"/></linearGradient><radialGradient id="_Radial11" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(40.166667,0,0,40.166667,147.666667,155.631054)"><stop offset="0" style="stop-color:#e87108;stop-opacity:1"/><stop offset="0.65" style="stop-color:#ea740c;stop-opacity:1"/><stop offset="1" style="stop-color:#f78621;stop-opacity:1"/></radialGradient><radialGradient id="_Radial12" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(28.927083,0,0,28.927083,147.645833,155.610505)"><stop offset="0" style="stop-color:#4a2402;stop-opacity:1"/><stop offset="1" style="stop-color:#000;stop-opacity:1"/></radialGradient><radialGradient id="_Radial13" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(111.208333,0,0,111.208333,147.8125,155.631054)"><stop offset="0" style="stop-color:#000;stop-opacity:0"/><stop offset="0.35" style="stop-color:#000;stop-opacity:0.1"/><stop offset="0.63" style="stop-color:#000;stop-opacity:0.5"/><stop offset="1" style="stop-color:#000;stop-opacity:0.7"/></radialGradient></defs></svg>
    `;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        visuals.PORT_SVG = `<svg id="svg6348" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 49.96 58.93"><g id="icn_port" data-name="icn port"><path id="port_2" data-name="port 2" d="M4.48 0h50v58.93h-50z" transform="translate(-4.48)" fill="#eaeaea"/><path id="port_1" data-name="port 1" d="M9.74 46.49V18.66h17.11v-6.91h4.72V2.59h12.92v8.82h5.06v35.08h-8v7.43H38.9v-7.51h-2v7.5h-2.19v-7.5h-2.16v7.5h-2.1v-7.5H28.6v7.5h-2.1v-7.5h-1.82v7.5h-2.46v-7.5h-1.68v7.5H18v-7.45z" transform="translate(-4.48)" fill="#a8aaa8"/><g id="text10060" style="isolation:isolate"><text id="port_text" transform="translate(22.21 40.2)" style="isolation:isolate" font-size="16" fill="#fff" font-family="ArialMT,Arial">B</text></g></g></svg>`;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        visuals.REMOVE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="123.773" viewBox="0 0 21.167 32.748" id="svg10208"><defs id="defs10202"><linearGradient x2="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(0 -2.30835 7.23512 0 1161.604 852.653)" id="linearGradient9407"><stop offset="0" id="stop9403" stop-color="#a9aba9"/><stop offset="1" id="stop9405" stop-color="#848484"/></linearGradient><linearGradient x2="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(0 2.61718 -8.4555 0 1161.604 932.35)" id="linearGradient9387"><stop offset="0" id="stop9383" stop-color="#303030"/><stop offset="1" id="stop9385" stop-color="#777"/></linearGradient><clipPath id="clipPath9357"><path d="M0 1145.871h1366V0H0z" id="path9355"/></clipPath><linearGradient x2="1" gradientUnits="userSpaceOnUse" gradientTransform="rotate(124.418 344.32 757.342) scale(10.33459)" id="linearGradient9347"><stop offset="0" id="stop9343" stop-color="#fff"/><stop offset="1" id="stop9345" stop-color="#9e9e9e"/></linearGradient><clipPath id="clipPath9305"><path d="M0 1145.871h1366V0H0z" id="path9303"/></clipPath><linearGradient x2="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(0 -5.71338 10.23004 0 1161.5 872.467)" id="linearGradient9295"><stop offset="0" id="stop9291" stop-color="#f2f2f2"/><stop offset="1" id="stop9293" stop-color="#7a7a7a"/></linearGradient><clipPath id="clipPath9273"><path d="M0 1145.871h1366V0H0z" id="path9271"/></clipPath></defs><g id="layer1" transform="translate(0 -264.252)"><g transform="matrix(.38484 0 0 -.38484 -436.414 624.07)" id="g9267"><g id="g9269" clip-path="url(#clipPath9273)"><g id="g9275" transform="translate(1188.02 889.514)"><path d="M0 0h-53.041c-.541 0-.98.254-.98.566v29.585c0 .313.439.566.98.566H0c.541 0 .979-.253.979-.566V.566C.979.254.541 0 0 0" id="path9277" fill="#f2f2f2"/></g></g></g><g transform="matrix(.38484 0 0 -.38484 -436.414 624.07)" id="g9279"><g id="g9281"><g id="g9287"><g id="g9289"><path d="M1134.979 898.024c-.541 0-.979-.254-.979-.567v-29.584c0-.313.438-.567.979-.567h53.042c.541 0 .979.254.979.567v29.584c0 .313-.438.567-.979.567z" id="path9297" fill="url(#linearGradient9295)"/></g></g></g></g><path d="M19.01 291.648H2.237v-22.204H19.01z" id="path9307" fill="#f2f2f2" stroke-width=".385"/><g id="g9309" transform="matrix(.38484 0 0 -.38484 11.821 288.693)"><path d="M0 0h-6.642c-.687 0-1.245.558-1.245 1.246v12.867c0 .688.558 1.246 1.245 1.246H0c.687 0 1.245-.558 1.245-1.246V1.246C1.245.558.687 0 0 0" id="path9311" fill="#f22a21"/></g><path d="M6.251 274.214c-.838 0-1.517.68-1.517 1.518v3.536h3.083v-3.536c0-.839-.68-1.518-1.518-1.518z" id="topleft" fill="#a9aba9" stroke-width=".385"/><path d="M4.734 281.185v3.725c0 .838.68 1.517 1.517 1.517H6.3c.838 0 1.518-.68 1.518-1.517v-3.725z" id="bottomleft" fill="#a9aba9" stroke-width=".385"/><g id="g9327" transform="matrix(.38484 0 0 -.38484 7.498 280.74)"><path d="M0 0h-6.352a.415.415 0 0 0-.415.416v1.717c0 .229.186.415.415.415H0a.415.415 0 0 0 .415-.415V.416A.415.415 0 0 0 0 0" id="path9329" fill="#f22a21"/></g><g transform="matrix(.38484 0 0 -.38484 -436.414 624.07)" id="g9331"><g id="g9333"><g id="g9339"><g id="g9341"><path d="M1157.731 904.68a3.697 3.697 0 1 1 7.393 0 3.697 3.697 0 0 1-7.393 0" id="path9349" fill="url(#linearGradient9347)"/></g></g></g></g><g id="g9359" transform="matrix(.38484 0 0 -.38484 10.556 276.771)"><path d="M0 0a2.244 2.244 0 1 0 0 4.488A2.244 2.244 0 0 0 0 0" id="path9361" fill="#f22a21"/></g><g id="centerbeacon" transform="matrix(.38484 0 0 -.38484 15.002 273.177)"><path d="M0 0h-23.265l-3.683 4.151v6.736H3.684V4.151z" id="path9365" fill="#a9aba9"/></g><path d="M12.061 283.616H9.026v-.48h3.035z" id="path9367" fill="#b42e29" stroke-width=".385"/><path d="M12.061 284.494H9.026v-.479h3.035z" id="path9369" fill="#b42e29" stroke-width=".385"/><g transform="matrix(.38484 0 0 -.38484 -436.414 624.07)" id="g9371"><g id="g9373"><g id="g9379"><g id="g9381"><path d="M1140.849 934.967a1.04 1.04 0 0 1-1.038-1.039v-12.452h43.585v12.452c0 .573-.465 1.039-1.037 1.039z" id="path9389" fill="url(#linearGradient9387)"/></g></g></g></g><g transform="matrix(.38484 0 0 -.38484 -436.414 624.07)" id="g9391"><g id="g9393"><g id="g9399"><g id="g9401"><path d="M1139.811 863.778v-12.453c0-.803.651-1.453 1.453-1.453h40.679c.803 0 1.453.65 1.453 1.453v12.453z" id="path9409" fill="url(#linearGradient9407)"/></g></g></g></g><path d="M14.878 274.214c-.838 0-1.518.68-1.518 1.518v3.536h3.083v-3.536c0-.839-.68-1.518-1.517-1.518z" id="topright" fill="#a9aba9" stroke-width=".385"/><path d="M13.36 281.185v3.725c0 .838.68 1.517 1.518 1.517h.048c.838 0 1.517-.68 1.517-1.517v-3.725z" id="bottomright" fill="#a9aba9" stroke-width=".385"/><g id="g9323" transform="matrix(.38484 0 0 -.38484 16.124 280.74)"><path d="M0 0h-6.352a.416.416 0 0 0-.415.416v1.717c0 .229.187.415.415.415H0a.415.415 0 0 0 .415-.415V.416A.415.415 0 0 0 0 0" id="path9325" fill="#006db4"/></g></g></svg>`;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        visuals.TOUCH_SENSOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 37 37"><defs><clipPath id="clip-path" transform="translate(-23.5 -19.95)"><path d="M27.94 55.37c-1.06 0-2-.6-2-1.36v-4.4H25a1 1 0 0 1-1-1V29.37a1 1 0 0 1 1-1h1v-5c0-.77.91-1.37 2-1.37h10.71v1.37h6.37V22h11.08c1.07 0 2 .6 2 1.37v5h1a1 1 0 0 1 1 1v19.24a1 1 0 0 1-1 1h-1V54c0 .76-.9 1.37-2 1.37z" fill="none"/></clipPath><linearGradient id="linear-gradient" x1="-419.47" y1="499.03" x2="-419.47" y2="498.9" gradientTransform="matrix(32.16 0 0 -33.37 13531 16705.16)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a8aaa8"/><stop offset="1" stop-color="#535453"/></linearGradient><linearGradient id="linear-gradient-2" x1="-523.02" y1="1202.1" x2="-523.91" y2="1202.1" gradientTransform="matrix(9.56 0 0 -6.22 5012.11 7495.73)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d42715"/><stop offset="1" stop-color="#a20800"/></linearGradient><linearGradient id="linear-gradient-3" x1="-937.08" y1="111.13" x2="-937.97" y2="111.13" gradientTransform="matrix(0 9.56 6.22 0 -672.58 8970)" xlink:href="#linear-gradient-2"/><linearGradient id="linear-gradient-4" x1="-227.08" y1="-525.1" x2="-227.97" y2="-525.1" gradientTransform="matrix(-9.56 0 0 6.22 -2147 3285.47)" xlink:href="#linear-gradient-2"/><linearGradient id="linear-gradient-5" x1="186.98" y1="565.87" x2="186.08" y2="565.87" gradientTransform="matrix(0 -9.56 -6.22 0 3537.68 1810.89)" xlink:href="#linear-gradient-2"/><linearGradient id="linear-gradient-6" x1="-523.02" y1="1202.1" x2="-523.91" y2="1202.1" gradientTransform="matrix(9.56 0 0 -6.22 5012.11 7495.73)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d42715"/><stop offset="1"/></linearGradient><linearGradient id="linear-gradient-7" x1="-937.08" y1="111.13" x2="-937.97" y2="111.13" gradientTransform="matrix(0 9.56 6.22 0 -672.58 8970)" xlink:href="#linear-gradient-6"/><linearGradient id="linear-gradient-8" x1="-227.08" y1="-525.1" x2="-227.97" y2="-525.1" gradientTransform="matrix(-9.56 0 0 6.22 -2147 3285.47)" xlink:href="#linear-gradient-6"/><linearGradient id="linear-gradient-9" x1="186.98" y1="565.87" x2="186.08" y2="565.87" gradientTransform="matrix(0 -9.56 -6.22 0 3537.68 1810.89)" xlink:href="#linear-gradient-6"/></defs><g style="isolation:isolate"><g id="_457f40bb-bec4-4a4a-9249-bb4ee7f4f5d6" data-name="457f40bb-bec4-4a4a-9249-bb4ee7f4f5d6"><g id="Touch_sensor" data-name="Touch sensor"><g clip-path="url(#clip-path)" id="touch_box" data-name="touch box"><g id="touch_box_grey" data-name="touch box grey"><g id="touch_box_total" data-name="touch box total"><path id="touch_box_1" data-name="touch box 1" d="M24.76 28.37h34.58a.76.76 0 0 1 .76.76v19.72a.76.76 0 0 1-.76.76H24.76a.76.76 0 0 1-.76-.76V29.13a.76.76 0 0 1 .76-.76z" transform="translate(-23.5 -19.95)" fill="#a8aaa8"/><image width="37" height="37" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACYAAAAmCAYAAACoPemuAAAACXBIWXMAAAsSAAALEgHS3X78AAAA/UlEQVRYR+2YvY3DMAxG3xekVGZw+gyQOW6Sm+VmuAEyTfr4VrB6ppBkGEb+6ATJFXyAIAigyEdbFWVm/EfW04MkXQu8hV3o7tlcajklJWALpOvXLpKBvu6NBHQsy3Uys7yGsbst8A3sAE+3PXCoe6MDvur+KAYcgR9Jx+mvTBSpPT6xXV3PfrH2HBLM3hhFqK1H2VDE5nhyNMY7c7GlLJG4yepewKcIMS8h5iXEvISYlxDzEmJeQsxLiHkJMS8h5iXEvISYlxDzMhf79HhxrD8Vy8AfMNSAd6+h1s9Qpz1mZpJ64JdCx/tp9Xszs3HUCSBpg3/g9ioyRWoAOAOiRFr4OQdRFAAAAABJRU5ErkJggg==" style="mix-blend-mode:multiply" opacity=".3"/><path id="touch_box_2-2" data-name="touch box 2-2" d="M27.94 22h10.77v1.37h6.37V22h11.07c1.07 0 2 .6 2 1.37V54c0 .76-.9 1.36-2 1.36H27.94c-1.07 0-2-.6-2-1.36V23.37c.06-.77.93-1.37 2-1.37z" transform="translate(-23.5 -19.95)" fill="url(#linear-gradient)"/><path id="touch_boxside_1" data-name="touch boxside 1" d="M35.08 11.45h.76v6.07h-.76z"/><path id="touch_boxside_2" data-name="touch boxside 2" d="M1.41 11.45h.76v6.07h-.76z"/><path id="touch_boxside_3" data-name="touch boxside 3" d="M35.08 20.1h.76v6.07h-.76z"/><path id="touch_boxside_4" data-name="touch boxside 4" d="M1.41 20.1h.76v6.07h-.76z"/></g></g></g><g id="touch_btn" data-name="touch btn"><path id="touch_gradient4" data-name="touch gradient4" fill="url(#linear-gradient-2)" d="M5.05 16.76h9.56v6.22H5.05z"/><path id="touch_gradient3" data-name="touch gradient3" fill="url(#linear-gradient-3)" d="M15.44 6.22h6.22v9.56h-6.22z"/><path id="touch_gradient2" data-name="touch gradient2" fill="url(#linear-gradient-4)" d="M22.49 16.76h9.56v6.22h-9.56z"/><path id="touch_gradient1" data-name="touch gradient1" fill="url(#linear-gradient-5)" d="M15.44 23.67h6.22v9.56h-6.22z"/><g id="touch_red" data-name="touch red"><circle cx="18.55" cy="19.8" r="6.07" fill="#d42715"/><circle cx="18.55" cy="19.8" r="5.94" fill="none" stroke="#a20800" stroke-width=".25"/></g><path id="touch_hole" data-name="touch hole" d="M40.52 37.33s-.05.91-.69.92h-1.31a2.13 2.13 0 0 0-.41 1.52c0 1.14.32 1.44.32 1.44h1.46a.58.58 0 0 1 .63.53v1.6a3.46 3.46 0 0 0 1.59.26 5.9 5.9 0 0 0 1.5-.26v-1.5a.67.67 0 0 1 .66-.63 9.38 9.38 0 0 0 1.3-.12s.36-.34.39-1.47-.31-1.48-.31-1.48h-1.53a.57.57 0 0 1-.67-.45.86.86 0 0 1 0-.16 9 9 0 0 1 0-1.47 4.31 4.31 0 0 0-2.92 0c-.03.62-.01 1.27-.01 1.27z" transform="translate(-23.5 -19.95)"/></g></g></g></g></svg>`;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    pxsim.ULTRASONIC_SVG = `<svg id="svg5190" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 83.53 35.14"><defs><clipPath id="clip-path" transform="translate(.04 -22.43)"><circle cx="17.53" cy="40" r="6.98" fill="none"/></clipPath><clipPath id="clip-path-2" transform="translate(.04 -22.43)"><circle cx="65.92" cy="40" r="6.98" fill="none"/></clipPath></defs><g id="ultra_sonic" data-name="ultra sonic"><path id="US_main_black2" data-name="US main black2" fill="#242424" d="M22.57 1.49h43.38v31.25H22.57z"/><path id="US_main_black1" data-name="US main black1" d="M30.16 8.47h25.33v17.59H30.16z"/><g id="US_eye1" data-name="US eye1"><g id="US_eye1_black" data-name="US eye1 black"><circle cx="17.57" cy="17.57" r="17.44" stroke="#b3b3b3" stroke-miterlimit="10" stroke-width=".25"/><circle cx="17.57" cy="17.57" r="17.32" fill="none"/></g><circle id="US_eye1_red" data-name="US eye1 red" cx="17.57" cy="17.57" r="10.77" fill="#ab1919"/><circle id="US_eye1_gold_circle" data-name="US eye1 gold circle" cx="17.57" cy="17.57" r="8.04" fill="#aa7707"/><circle id="US_eye1_wh_in_gold" data-name="US eye1 wh in gold" cx="17.57" cy="17.57" r="6.98" fill="#f1f1f1"/><g clip-path="url(#clip-path)" id="US_eye1_net" data-name="US eye1 net"><g id="US_eye1_net_mask" data-name="US eye1 net mask"><g id="US_eye1_net_total" data-name="US eye1 net total" fill="#aa7707"><path id="US_eye1_net14" data-name="US eye1 net14" transform="rotate(-30 -30.693 33.636)" d="M10.84 33.53h.61v22.79h-.61z"/><path id="US_eye1_net13" data-name="US eye1 net13" transform="rotate(-30 -18.79 36.465)" d="M11.8 47.44h22.51v.61H11.8z"/><path id="US_eye1_net12" data-name="US eye1 net12" transform="rotate(-30 -28.208 32.202)" d="M13.33 32.09h.61v22.79h-.61z"/><path id="US_eye1_net11" data-name="US eye1 net11" transform="rotate(-30 -20.225 33.98)" d="M10.36 44.95h22.51v.61H10.36z"/><path id="US_eye1_net10" data-name="US eye1 net10" transform="rotate(-30 -25.7 30.754)" d="M15.83 30.65h.61v22.79h-.61z"/><path id="US_eye1_net9" data-name="US eye1 net9" transform="rotate(-30 -21.673 31.473)" d="M8.92 42.45h22.51v.61H8.92z"/><path id="US_eye1_net8" data-name="US eye1 net8" transform="rotate(-30 -23.216 29.32)" d="M18.33 29.21h.61V52h-.61z"/><path id="US_eye1_net7" data-name="US eye1 net7" transform="rotate(-30 -23.107 28.988)" d="M7.47 39.96h22.51v.61H7.47z"/><path id="US_eye1_net6" data-name="US eye1 net6" transform="rotate(-30 -20.713 27.89)" d="M20.82 27.77h.61v22.79h-.61z"/><path id="US_eye1_net5" data-name="US eye1 net5" transform="rotate(-30 -24.555 26.48)" d="M6.03 37.46h22.51v.61H6.03z"/><path id="US_eye1_net4" data-name="US eye1 net4" transform="rotate(-30 -18.224 26.437)" d="M23.32 26.32h.61v22.79h-.61z"/><path id="US_eye1_net3" data-name="US eye1 net3" transform="rotate(-30 -25.99 23.996)" d="M4.59 34.96H27.1v.61H4.59z"/><path id="US_eye1_net2" data-name="US eye1 net2" transform="rotate(-30 -15.72 25.008)" d="M25.81 24.88h.61v22.79h-.61z"/><path id="US_eye1_net1" data-name="US eye1 net1" transform="rotate(-30 -27.438 21.488)" d="M3.15 32.47h22.51v.61H3.15z"/></g></g></g></g><g id="US_eye2" data-name="US eye2"><g id="US_eye2_black" data-name="US eye2 black"><circle cx="65.96" cy="17.57" r="17.44" stroke="#b3b3b3" stroke-miterlimit="10" stroke-width=".25"/><circle cx="65.96" cy="17.57" r="17.32" fill="none"/></g><circle id="US_eye2_red" data-name="US eye2 red" cx="65.96" cy="17.57" r="10.77" fill="#ab1919"/><circle id="US_eye2_gold_circle" data-name="US eye2 gold circle" cx="65.96" cy="17.57" r="8.04" fill="#aa7707"/><circle id="US_eye2_wh_in_gold" data-name="US eye2 wh in gold" cx="65.96" cy="17.57" r="6.98" fill="#f1f1f1"/><g clip-path="url(#clip-path-2)" id="US_eye2_net" data-name="US eye2 net"><g id="US_eye2_net_mask" data-name="US eye2 net mask"><g id="US_eye2_net_total" data-name="US eye2 net total" fill="#aa7707"><path id="US_eye2_net14" data-name="US eye2 net14" transform="rotate(-30 17.686 33.64)" d="M59.23 33.53h.61v22.79h-.61z"/><path id="US_eye2_net13" data-name="US eye2 net13" transform="rotate(-30 29.607 36.473)" d="M60.18 47.44h22.51v.61H60.18z"/><path id="US_eye2_net12" data-name="US eye2 net12" transform="rotate(-30 20.19 32.21)" d="M61.72 32.09h.61v22.79h-.61z"/><path id="US_eye2_net11" data-name="US eye2 net11" transform="rotate(-30 28.16 33.965)" d="M58.74 44.95h22.51v.61H58.74z"/><path id="US_eye2_net10" data-name="US eye2 net10" transform="rotate(-30 22.679 30.757)" d="M64.22 30.65h.61v22.79h-.61z"/><path id="US_eye2_net9" data-name="US eye2 net9" transform="rotate(-30 26.725 31.48)" d="M57.3 42.45h22.51v.61H57.3z"/><path id="US_eye2_net8" data-name="US eye2 net8" transform="rotate(-30 25.182 29.327)" d="M66.71 29.21h.61V52h-.61z"/><path id="US_eye2_net7" data-name="US eye2 net7" transform="rotate(-30 25.277 28.973)" d="M55.86 39.96h22.51v.61H55.86z"/><path id="US_eye2_net6" data-name="US eye2 net6" transform="rotate(-30 27.671 27.874)" d="M69.21 27.77h.61v22.79h-.61z"/><path id="US_eye2_net5" data-name="US eye2 net5" transform="rotate(-30 23.842 26.489)" d="M54.42 37.46h22.51v.61H54.42z"/><path id="US_eye2_net4" data-name="US eye2 net4" transform="rotate(-30 30.174 26.445)" d="M71.71 26.32h.61v22.79h-.61z"/><path id="US_eye2_net3" data-name="US eye2 net3" transform="rotate(-30 22.394 23.98)" d="M52.98 34.96h22.51v.61H52.98z"/><path id="US_eye2_net2" data-name="US eye2 net2" transform="rotate(-30 32.663 24.992)" d="M74.2 24.88h.61v22.79h-.61z"/><path id="US_eye2_net1" data-name="US eye2 net1" transform="rotate(-30 20.96 21.496)" d="M51.54 32.47h22.51v.61H51.54z"/></g></g></g></g></g></svg>`;
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class BackgroundViewControl extends visuals.ControlView {
            getInnerView() {
                this.backgroundGroup = pxsim.svg.elt("g");
                this.backgroundRect = pxsim.svg.child(this.backgroundGroup, "rect", {
                    'x': 0,
                    'y': 0,
                    'width': '100%',
                    'height': '100%',
                    'style': `fill: ${this.theme.backgroundViewColor}; stroke: #A8A9A8; stroke-width: 3px; stroke-opacity: 0.2`
                });
                return this.backgroundGroup;
            }
            buildDom() {
                this.content = pxsim.svg.elt("svg", { width: "100%", height: "100%" });
                this.content.appendChild(this.getInnerView());
                return this.content;
            }
            resize(width, height, strict) {
                super.resize(width, height, strict);
                this.backgroundRect.setAttribute('stroke-dasharray', `${height + width + height} 1000`);
                this.backgroundRect.setAttribute('stroke-dashoffset', `-${width}`);
            }
            getInnerWidth() {
                return 76.84;
            }
            getInnerHeight() {
                return 173.86;
            }
        }
        visuals.BackgroundViewControl = BackgroundViewControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class CloseIconControl extends visuals.ControlView {
            getInnerView() {
                this.closeGroup = pxsim.svg.elt("g");
                this.closeGroup.style.cursor = 'pointer';
                const circleCloseWrapper = pxsim.svg.child(this.closeGroup, "g");
                pxsim.svg.child(circleCloseWrapper, "circle", {
                    'cx': 16,
                    'cy': 16,
                    'r': 16,
                    'style': "fill: transparent;"
                });
                pxsim.svg.child(circleCloseWrapper, "circle", {
                    'cx': 16,
                    'cy': 16,
                    'r': 15,
                    'style': "fill: none; stroke: #a8aaa8; stroke-width: 2px"
                });
                pxsim.svg.child(this.closeGroup, "rect", {
                    'x': 10,
                    'y': 16,
                    'width': 18,
                    'height': 2,
                    'transform': "translate(-9.46 17.41) rotate(-45)",
                    'style': "fill: #a8aaa8"
                });
                pxsim.svg.child(this.closeGroup, "rect", {
                    'x': 18,
                    'y': 8,
                    'width': 2,
                    'height': 18,
                    'transform': "translate(-9.46 17.41) rotate(-45)",
                    'style': "fill: #a8aaa8"
                });
                return this.closeGroup;
            }
            buildDom() {
                this.content = pxsim.svg.elt("svg", {
                    width: "100%",
                    height: "100%",
                    viewBox: "0 0 32 32"
                });
                this.content.appendChild(this.getInnerView());
                return this.content;
            }
            getInnerHeight() {
                return 32;
            }
            getInnerWidth() {
                return 32;
            }
        }
        visuals.CloseIconControl = CloseIconControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        const COLOR_ITEMS = [
            { id: 'red', value: 5, fill: '#f12a21' },
            { id: 'yellow', value: 4, fill: '#ffd01b' },
            { id: 'blue', value: 2, fill: '#006db3' },
            { id: 'green', value: 3, fill: '#00934b' },
            { id: 'black', value: 1, fill: '#000' },
            { id: 'brown', value: 7, fill: '#6c2d00' },
            { id: 'white', value: 6, fill: '#fff', stroke: '#94989b' },
            { id: 'none', value: 0, fill: '#fff', stroke: '#94989b', opacity: '0%' }
        ];
        class ColorGridControl extends visuals.ControlView {
            constructor() {
                super(...arguments);
                this.colorDivs = [];
            }
            getInnerView() {
                this.group = pxsim.svg.elt("g");
                this.group.setAttribute("transform", `translate(2, 2.5) scale(0.6)`);
                this.colorDivs = [];
                let cy = -4;
                for (let c = 0; c < COLOR_ITEMS.length; c++) {
                    const item = COLOR_ITEMS[c];
                    const cx = c % 2 == 0 ? 2.2 : 7.5;
                    if (c % 2 == 0)
                        cy += 5;
                    const circleWrapper = pxsim.svg.child(this.group, "g");
                    const style = `fill: ${item.fill};` + (item.opacity ? ` fill-opacity: ${item.opacity};` : "");
                    const circle = pxsim.svg.child(circleWrapper, "circle", {
                        'class': `sim-color-grid-circle sim-color-grid-${item.id}`,
                        'cx': cx,
                        'cy': cy,
                        'r': 2,
                        'style': style
                    });
                    this.colorDivs.push(circle);
                    if (item.stroke) {
                        pxsim.svg.child(circleWrapper, "circle", {
                            'cx': cx,
                            'cy': cy,
                            'r': 2,
                            'style': `fill: none; stroke: ${item.stroke}; stroke-width: 0.1px`
                        });
                    }
                    pxsim.pointerEvents.down.forEach(evid => circleWrapper.addEventListener(evid, () => {
                        this.setColor(item.value);
                    }));
                }
                return this.group;
            }
            getInnerWidth() {
                return 9.5;
            }
            getInnerHeight() {
                return 15;
            }
            updateState() {
                if (!this.visible)
                    return;
                const node = this.state;
                const color = node.getValue();
                for (let c = 0; c < COLOR_ITEMS.length; c++) {
                    const colorDiv = this.colorDivs[c];
                    if (COLOR_ITEMS[c].value === color) {
                        pxsim.U.addClass(colorDiv, 'sim-color-selected');
                    }
                    else {
                        pxsim.U.removeClass(colorDiv, 'sim-color-selected');
                    }
                }
            }
            setColor(color) {
                const currentColor = this.state.getValue();
                this.state.setColor(currentColor === color ? 0 : color);
            }
        }
        visuals.ColorGridControl = ColorGridControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        const PRINT_OFFSET_H = 16;
        const RGB_LETTERS = ["R", "G", "B"];
        const RGB_COLORS = ["red", "green", "blue"];
        class ColorRGBWheelControl extends visuals.ControlView {
            constructor() {
                super(...arguments);
                this.colorGradient = [];
                this.reporter = [];
                this.rect = [];
                this.captured = false;
                this.capturedIndex = -1;
            }
            getInnerWidth() {
                return 120;
            }
            getInnerHeight() {
                return 192;
            }
            getReporterHeight() {
                return 70;
            }
            getSliderWidth() {
                return 24;
            }
            getSliderHeight() {
                return 100;
            }
            getMaxValue() {
                return 512;
            }
            updateState() {
                if (!this.visible)
                    return;
                const node = this.state;
                const values = node.getValues();
                let inverseValue = [];
                for (let i = 0; i < 3; i++) {
                    inverseValue[i] = this.getMaxValue() - values[i];
                    inverseValue[i] = pxsim.math.map(inverseValue[i], 0, this.getMaxValue(), 0, 100);
                    inverseValue[i] = pxsim.math.clamp(0, 100, inverseValue[i]);
                    pxsim.svg.setGradientValue(this.colorGradient[i], inverseValue[i] + "%");
                    this.reporter[i].textContent = RGB_LETTERS[i] + ": " + `${parseFloat((values[i]).toString()).toFixed(0)}`;
                }
            }
            updateColorLevel(pt, parent, ev, index) {
                let cur = pxsim.svg.cursorPoint(pt, parent, ev);
                const bBox = this.rect[index].getBoundingClientRect();
                const height = bBox.height;
                let t = Math.max(0, Math.min(1, (height + bBox.top / this.scaleFactor - cur.y / this.scaleFactor) / height));
                const state = this.state;
                let colorsVal = this.state.getValues();
                colorsVal[index] = t * this.getMaxValue();
                state.setColors(colorsVal);
            }
            getInnerView(parent, globalDefs) {
                this.group = pxsim.svg.elt("g");
                let gc = "gradient-color-" + this.getPort();
                let prevColorGradient = [];
                for (let i = 0; i < 3; i++) {
                    prevColorGradient[i] = globalDefs.querySelector(`#${gc + "-" + i}`);
                    this.colorGradient[i] = prevColorGradient[i] ? prevColorGradient[i] : pxsim.svg.linearGradient(globalDefs, gc + "-" + i, false);
                    pxsim.svg.setGradientValue(this.colorGradient[i], "50%");
                    pxsim.svg.setGradientColors(this.colorGradient[i], "black", RGB_COLORS[i]);
                }
                let reporterGroup = [];
                for (let i = 0; i < 3; i++) {
                    reporterGroup[i] = pxsim.svg.child(this.group, "g");
                    reporterGroup[i].setAttribute("transform", `translate(${this.getWidth() / 2}, ${18 + PRINT_OFFSET_H * i})`);
                    this.reporter[i] = pxsim.svg.child(reporterGroup[i], "text", {
                        'text-anchor': 'middle',
                        'class': 'sim-text number large inverted',
                        'style': 'font-size: 18px;'
                    });
                }
                let sliderGroup = [];
                for (let i = 0; i < 3; i++) {
                    sliderGroup[i] = pxsim.svg.child(this.group, "g");
                    const translateX = (this.getWidth() / 2 - this.getSliderWidth() / 2 - 36) + 36 * i;
                    sliderGroup[i].setAttribute("transform", `translate(${translateX}, ${this.getReporterHeight()})`);
                    this.rect[i] = pxsim.svg.child(sliderGroup[i], "rect", {
                        "width": this.getSliderWidth(),
                        "height": this.getSliderHeight(),
                        "style": `fill: url(#${gc + "-" + i})`
                    });
                }
                let pt = parent.createSVGPoint();
                for (let i = 0; i < 3; i++) {
                    visuals.touchEvents(this.rect[i], ev => {
                        if (this.captured && ev.clientY) {
                            ev.preventDefault();
                            this.updateColorLevel(pt, parent, ev, this.capturedIndex);
                        }
                    }, ev => {
                        this.captured = true;
                        this.capturedIndex = i;
                        if (ev.clientY) {
                            this.rect[i].setAttribute('cursor', '-webkit-grabbing');
                            this.rect[i].setAttribute('class', "rect" + RGB_LETTERS[i]);
                            this.updateColorLevel(pt, parent, ev, i);
                        }
                    }, () => {
                        this.captured = false;
                        this.capturedIndex = -1;
                        this.rect[i].setAttribute('cursor', '-webkit-grab');
                    });
                }
                return this.group;
            }
        }
        visuals.ColorRGBWheelControl = ColorRGBWheelControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class ColorWheelControl extends visuals.ControlView {
            getInnerWidth() {
                return 111;
            }
            getInnerHeight() {
                return 192;
            }
            getReporterHeight() {
                return 38;
            }
            getSliderWidth() {
                return 62;
            }
            getSliderHeight() {
                return 131;
            }
            getMaxValue(state) {
                return (state == pxsim.ColorSensorMode.RefRaw ? 1023 : 100);
            }
            updateState() {
                if (!this.visible)
                    return;
                const node = this.state;
                const value = node.getValue();
                let inverseValue = this.getMaxValue(node.getMode()) - value;
                if (node.getMode() == pxsim.ColorSensorMode.RefRaw) {
                    inverseValue = pxsim.math.map(inverseValue, 0, 1023, 0, 100);
                }
                pxsim.svg.setGradientValue(this.colorGradient, inverseValue + "%");
                this.reporter.textContent = `${parseFloat((value).toString()).toFixed(0)}`;
                if (node.getMode() != pxsim.ColorSensorMode.RefRaw) {
                    this.reporter.textContent += `%`;
                }
            }
            updateColorLevel(pt, parent, ev) {
                let cur = pxsim.svg.cursorPoint(pt, parent, ev);
                const bBox = this.rect.getBoundingClientRect();
                const height = bBox.height;
                let t = Math.max(0, Math.min(1, (height + bBox.top / this.scaleFactor - cur.y / this.scaleFactor) / height));
                const state = this.state;
                state.setColor(t * this.getMaxValue(state.getMode()));
            }
            getInnerView(parent, globalDefs) {
                this.group = pxsim.svg.elt("g");
                let gc = "gradient-color-" + this.getPort();
                const prevColorGradient = globalDefs.querySelector(`#${gc}`);
                this.colorGradient = prevColorGradient ? prevColorGradient : pxsim.svg.linearGradient(globalDefs, gc, false);
                pxsim.svg.setGradientValue(this.colorGradient, "50%");
                pxsim.svg.setGradientColors(this.colorGradient, "black", "yellow");
                const reporterGroup = pxsim.svg.child(this.group, "g");
                reporterGroup.setAttribute("transform", `translate(${this.getWidth() / 2}, 20)`);
                this.reporter = pxsim.svg.child(reporterGroup, "text", {
                    'text-anchor': 'middle',
                    'x': 0,
                    'y': 0,
                    'class': 'sim-text number large inverted'
                });
                const sliderGroup = pxsim.svg.child(this.group, "g");
                sliderGroup.setAttribute("transform", `translate(${this.getWidth() / 2 - this.getSliderWidth() / 2}, ${this.getReporterHeight()})`);
                const rect = pxsim.svg.child(sliderGroup, "rect", {
                    "width": this.getSliderWidth(),
                    "height": this.getSliderHeight(),
                    "style": `fill: url(#${gc})`
                });
                this.rect = rect;
                let pt = parent.createSVGPoint();
                let captured = false;
                visuals.touchEvents(rect, ev => {
                    if (captured && ev.clientY) {
                        ev.preventDefault();
                        this.updateColorLevel(pt, parent, ev);
                    }
                }, ev => {
                    captured = true;
                    if (ev.clientY) {
                        rect.setAttribute('cursor', '-webkit-grabbing');
                        this.updateColorLevel(pt, parent, ev);
                    }
                }, () => {
                    captured = false;
                    rect.setAttribute('cursor', '-webkit-grab');
                });
                return this.group;
            }
        }
        visuals.ColorWheelControl = ColorWheelControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        const SLIDER_HANDLE_HEIGHT = 26;
        const SLIDER_SIDE_PADDING = 6;
        class DistanceSliderControl extends visuals.ControlView {
            getInnerWidth() {
                return 111;
            }
            getInnerHeight() {
                return 192;
            }
            getReporterHeight() {
                return 38;
            }
            getSliderWidth() {
                return 62;
            }
            getSliderHeight() {
                return 131;
            }
            getMaxValue() {
                return 250; // cm
            }
            updateState() {
                if (!this.visible)
                    return;
                const node = this.state;
                const percentage = node.getValue() / 10; /* convert back to cm */
                const y = this.getSliderHeight() * percentage / this.getMaxValue();
                this.slider.setAttribute("transform", `translate(0, ${y - SLIDER_HANDLE_HEIGHT / 2})`);
                this.reporter.textContent = `${parseFloat((percentage).toString()).toFixed(0)}cm`; // Update reporter text
            }
            updateSliderValue(pt, parent, ev) {
                let cur = pxsim.svg.cursorPoint(pt, parent, ev);
                const bBox = this.rect.getBoundingClientRect();
                const height = bBox.height;
                let t = Math.max(0, Math.min(1, (height + bBox.top / this.scaleFactor - cur.y / this.scaleFactor) / height));
                const state = this.state;
                state.setDistance((1 - t) * (this.getMaxValue()));
            }
            getInnerView(parent, globalDefs) {
                let gid = "gradient-slider-" + this.getPort();
                this.group = pxsim.svg.elt("g");
                const prevGradient = globalDefs.querySelector(`#${gid}`);
                this.gradient = prevGradient ? prevGradient : visuals.createGradient(gid, this.getGradientDefinition());
                this.gradient.setAttribute('x1', '0%');
                this.gradient.setAttribute('y1', '0%');
                this.gradient.setAttribute('x2', '0%');
                this.gradient.setAttribute('y2', '100%');
                // this.gradient.setAttribute('gradientTransform', 'matrix(50, 0, 0, -110, 21949.45, 46137.67)');
                // this.gradient.setAttribute('gradientUnits', 'userSpaceOnUse');
                globalDefs.appendChild(this.gradient);
                this.group = pxsim.svg.elt("g");
                const reporterGroup = pxsim.svg.child(this.group, "g");
                reporterGroup.setAttribute("transform", `translate(${this.getWidth() / 2}, 20)`);
                this.reporter = pxsim.svg.child(reporterGroup, "text", {
                    'text-anchor': 'middle',
                    'x': 0,
                    'y': 0,
                    'class': 'sim-text number large inverted'
                });
                const sliderGroup = pxsim.svg.child(this.group, "g");
                sliderGroup.setAttribute("transform", `translate(${this.getInnerWidth() / 2 - this.getSliderWidth() / 2}, ${this.getReporterHeight()})`);
                const rect = pxsim.svg.child(sliderGroup, "rect", {
                    'x': SLIDER_SIDE_PADDING,
                    'y': 2,
                    'width': this.getSliderWidth() - SLIDER_SIDE_PADDING * 2,
                    'height': this.getSliderHeight(),
                    'style': `fill: url(#${gid})`
                });
                this.rect = rect;
                this.slider = pxsim.svg.child(sliderGroup, "g", { "transform": "translate(0, 0)" });
                const sliderInner = pxsim.svg.child(this.slider, "g");
                pxsim.svg.child(sliderInner, "rect", {
                    'width': this.getSliderWidth(),
                    'height': SLIDER_HANDLE_HEIGHT,
                    'rx': 2,
                    'ry': 2,
                    'style': 'fill: #f12a21'
                });
                pxsim.svg.child(sliderInner, "rect", {
                    'x': 0.5,
                    'y': 0.5,
                    'width': this.getSliderWidth() - 1,
                    'height': SLIDER_HANDLE_HEIGHT - 1,
                    'rx': 1.5,
                    'ry': 1.5,
                    'style': 'fill: none; stroke: #b32e29'
                });
                const dragSurface = pxsim.svg.child(this.group, "rect", {
                    x: 0,
                    y: 0,
                    width: this.getInnerWidth(),
                    height: this.getInnerHeight(),
                    opacity: 0,
                    cursor: '-webkit-grab'
                });
                let pt = parent.createSVGPoint();
                let captured = false;
                visuals.touchEvents(dragSurface, ev => {
                    if (captured && ev.clientY != undefined) {
                        ev.preventDefault();
                        this.updateSliderValue(pt, parent, ev);
                    }
                }, ev => {
                    captured = true;
                    if (ev.clientY != undefined) {
                        dragSurface.setAttribute('cursor', '-webkit-grabbing');
                        this.updateSliderValue(pt, parent, ev);
                    }
                }, () => {
                    captured = false;
                    dragSurface.setAttribute('cursor', '-webkit-grab');
                });
                return this.group;
            }
            getGradientDefinition() {
                return {
                    stops: [
                        { offset: 0, color: '#626262' },
                        { offset: 100, color: "#ddd" }
                    ]
                };
            }
        }
        visuals.DistanceSliderControl = DistanceSliderControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class LightWheelControl extends visuals.ControlView {
            getInnerWidth() {
                return 111;
            }
            getInnerHeight() {
                return 192;
            }
            getReporterHeight() {
                return 38;
            }
            getSliderWidth() {
                return 62;
            }
            getSliderHeight() {
                return 131;
            }
            getMinValue(state) {
                if (state.getMode() == pxsim.NXTLightSensorMode.ReflectedLight)
                    return state.brightReflectedLight;
                else if (state.getMode() == pxsim.NXTLightSensorMode.AmbientLight)
                    return state.brightAmbientLight;
                return 0;
            }
            getMaxValue(state) {
                if (state.getMode() == pxsim.NXTLightSensorMode.ReflectedLightRaw || state.getMode() == pxsim.NXTLightSensorMode.AmbientLightRaw) {
                    return 4095;
                }
                else if (state.getMode() == pxsim.NXTLightSensorMode.ReflectedLight) {
                    return state.darkReflectedLight;
                }
                else if (state.getMode() == pxsim.NXTLightSensorMode.AmbientLight) {
                    return state.darkAmbientLight;
                }
                return 100;
            }
            updateState() {
                if (!this.visible)
                    return;
                const node = this.state;
                const value = node.getValue();
                let inverseValue = this.getMaxValue(node) - value + this.getMinValue(node);
                if (node.getMode() == pxsim.NXTLightSensorMode.ReflectedLightRaw || node.getMode() == pxsim.NXTLightSensorMode.AmbientLightRaw) {
                    inverseValue = pxsim.math.map(inverseValue, 0, 4095, 0, 100);
                    inverseValue = pxsim.math.clamp(0, 100, inverseValue);
                }
                else if (node.getMode() == pxsim.NXTLightSensorMode.ReflectedLight) {
                    inverseValue = pxsim.math.map(inverseValue, node.darkReflectedLight, node.brightReflectedLight, 0, 100);
                    inverseValue = pxsim.math.clamp(0, 100, inverseValue);
                }
                else if (node.getMode() == pxsim.NXTLightSensorMode.AmbientLight) {
                    inverseValue = pxsim.math.map(inverseValue, node.darkAmbientLight, node.brightAmbientLight, 0, 100);
                    inverseValue = pxsim.math.clamp(0, 100, inverseValue);
                }
                pxsim.svg.setGradientValue(this.lightGradient, inverseValue + "%");
                if (node.getMode() == pxsim.NXTLightSensorMode.ReflectedLightRaw || node.getMode() == pxsim.NXTLightSensorMode.AmbientLightRaw) {
                    this.reporter.textContent = `${Math.floor(parseFloat(value.toString()))}`;
                }
                else {
                    this.reporter.textContent = `${Math.floor(pxsim.math.map(parseFloat(value.toString()), this.getMaxValue(node), this.getMinValue(node), 0, 100))}%`;
                }
            }
            updateLightLevel(pt, parent, ev) {
                const state = this.state;
                let cur = pxsim.svg.cursorPoint(pt, parent, ev);
                const bBox = this.rect.getBoundingClientRect();
                const height = bBox.height;
                let t = Math.max(0, Math.min(1, (height + bBox.top / this.scaleFactor - cur.y / this.scaleFactor) / height));
                if (state.getMode() == pxsim.NXTLightSensorMode.ReflectedLight || state.getMode() == pxsim.NXTLightSensorMode.AmbientLight) {
                    t = 1 - t;
                }
                state.setLight(this.getMinValue(state) + t * (this.getMaxValue(state) - this.getMinValue(state)));
            }
            getInnerView(parent, globalDefs) {
                this.group = pxsim.svg.elt("g");
                let gc = "gradient-light-" + this.getPort();
                const prevLightGradient = globalDefs.querySelector(`#${gc}`);
                this.lightGradient = prevLightGradient ? prevLightGradient : pxsim.svg.linearGradient(globalDefs, gc, false);
                pxsim.svg.setGradientValue(this.lightGradient, "50%");
                pxsim.svg.setGradientColors(this.lightGradient, "black", "yellow");
                const reporterGroup = pxsim.svg.child(this.group, "g");
                reporterGroup.setAttribute("transform", `translate(${this.getWidth() / 2}, 20)`);
                this.reporter = pxsim.svg.child(reporterGroup, "text", {
                    'text-anchor': 'middle',
                    'x': 0,
                    'y': 0,
                    'class': 'sim-text number large inverted'
                });
                const sliderGroup = pxsim.svg.child(this.group, "g");
                sliderGroup.setAttribute("transform", `translate(${this.getWidth() / 2 - this.getSliderWidth() / 2}, ${this.getReporterHeight()})`);
                const rect = pxsim.svg.child(sliderGroup, "rect", {
                    "width": this.getSliderWidth(),
                    "height": this.getSliderHeight(),
                    "style": `fill: url(#${gc})`
                });
                this.rect = rect;
                let pt = parent.createSVGPoint();
                let captured = false;
                visuals.touchEvents(rect, ev => {
                    if (captured && ev.clientY) {
                        ev.preventDefault();
                        this.updateLightLevel(pt, parent, ev);
                    }
                }, ev => {
                    captured = true;
                    if (ev.clientY) {
                        rect.setAttribute('cursor', '-webkit-grabbing');
                        this.updateLightLevel(pt, parent, ev);
                    }
                }, () => {
                    captured = false;
                    rect.setAttribute('cursor', '-webkit-grab');
                });
                return this.group;
            }
        }
        visuals.LightWheelControl = LightWheelControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class MotorReporterControl extends visuals.ControlView {
            getInnerView() {
                this.group = pxsim.svg.elt("g");
                const outerCircle = pxsim.svg.child(this.group, "circle", {
                    'stroke-dasharray': 565.48,
                    'stroke-dashoffset': 0,
                    'cx': 100,
                    'cy': 100,
                    'r': 90,
                    'style': `fill: transparent; transition: stroke-dashoffset 1s linear;`,
                    'stroke': '#a8aaa8',
                    'stroke-width': '1rem'
                });
                this.circleBar = pxsim.svg.child(this.group, "circle", {
                    'stroke-dasharray': 565.48,
                    'stroke-dashoffset': 0,
                    'cx': 100,
                    'cy': 100,
                    'r': 90,
                    'style': `fill: transparent; transition: stroke-dashoffset 1s linear;`,
                    'stroke': '#f12a21',
                    'stroke-width': '1rem'
                });
                this.reporter = pxsim.svg.child(this.group, "text", {
                    'x': this.getWidth() / 2,
                    'y': this.getHeight() / 2,
                    'text-anchor': 'middle',
                    'dominant-baseline': 'middle',
                    'style': 'font-size: 50px',
                    'class': 'sim-text inverted number'
                });
                return this.group;
            }
            getInnerWidth() {
                return 200;
            }
            getInnerHeight() {
                return 200;
            }
            updateState() {
                if (!this.visible)
                    return;
                const node = this.state;
                const speed = node.getSpeed();
                this.updateSpeed(speed);
                this.reporter.textContent = `${speed}`; // Update reporter
            }
            updateSpeed(speed) {
                let c = Math.PI * (90 * 2);
                speed = Math.abs(speed);
                let pct = ((100 - speed) / 100) * c;
                this.circleBar.setAttribute('stroke-dashoffset', `${pct}`);
            }
        }
        visuals.MotorReporterControl = MotorReporterControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        const SLIDER_RADIUS = 100;
        class MotorSliderControl extends visuals.ControlView {
            constructor() {
                super(...arguments);
                this.internalAngle = 0;
            }
            getInnerView(parent, globalDefs) {
                this.group = pxsim.svg.elt("g");
                const slider = pxsim.svg.child(this.group, 'g', { 'transform': 'translate(25, 25)' });
                const outerCircle = pxsim.svg.child(slider, "circle", {
                    'stroke-dasharray': 565.48,
                    'stroke-dashoffset': 0,
                    'cx': 100,
                    'cy': 100,
                    'r': 90,
                    'style': `fill: transparent`,
                    'stroke': '#a8aaa8',
                    'stroke-width': '1rem'
                });
                this.reporter = pxsim.svg.child(this.group, "text", {
                    'x': this.getInnerWidth() / 2,
                    'y': this.getInnerHeight() / 2,
                    'text-anchor': 'middle',
                    'dominant-baseline': 'middle',
                    'style': 'font-size: 50px',
                    'class': 'sim-text inverted number'
                });
                this.dial = pxsim.svg.child(slider, "g", { 'cursor': '-webkit-grab' });
                const handleInner = pxsim.svg.child(this.dial, "g");
                pxsim.svg.child(handleInner, "circle", {
                    'cx': 0,
                    'cy': 0,
                    'r': 30,
                    'style': 'fill: #f12a21'
                });
                pxsim.svg.child(handleInner, "circle", {
                    'cx': 0,
                    'cy': 0,
                    'r': 29.5,
                    'style': 'fill: none; stroke: #b32e29'
                });
                this.updateDial();
                let pt = parent.createSVGPoint();
                let captured = false;
                const dragSurface = pxsim.svg.child(this.group, "rect", {
                    x: 0,
                    y: 0,
                    width: this.getInnerWidth(),
                    height: this.getInnerHeight(),
                    opacity: 0,
                    cursor: '-webkit-grab'
                });
                visuals.touchEvents(dragSurface, ev => {
                    if (captured && ev.clientY != undefined) {
                        ev.preventDefault();
                        this.updateSliderValue(pt, parent, ev);
                        this.handleSliderMove();
                    }
                }, ev => {
                    captured = true;
                    if (ev.clientY != undefined) {
                        this.updateSliderValue(pt, parent, ev);
                        this.handleSliderDown();
                    }
                }, () => {
                    captured = false;
                    this.handleSliderUp();
                });
                return this.group;
            }
            getInnerWidth() {
                return 250;
            }
            getInnerHeight() {
                return 250;
            }
            updateSliderValue(pt, parent, ev) {
                let cur = pxsim.svg.cursorPoint(pt, parent, ev);
                let bBox = this.content.getBoundingClientRect();
                const coords = {
                    x: cur.x / this.scaleFactor - bBox.left / this.scaleFactor,
                    y: cur.y / this.scaleFactor - bBox.top / this.scaleFactor
                };
                const radius = SLIDER_RADIUS / 2;
                const dx = coords.x - radius;
                const dy = coords.y - radius;
                const atan = Math.atan(-dy / dx);
                let deg = Math.ceil(atan * (180 / Math.PI));
                if (dx < 0) {
                    deg -= 270;
                }
                else if (dy > 0) {
                    deg -= 450;
                }
                else if (dx >= 0 && dy <= 0) {
                    deg = 90 - deg;
                }
                const value = Math.abs(Math.ceil((deg % 360)));
                this.internalAngle = value;
                this.updateDial();
                this.prevVal = deg;
                this.lastPosition = cur.x;
            }
            handleSliderDown() {
                const state = this.state;
                state.manualMotorDown();
            }
            handleSliderMove() {
                this.dial.setAttribute('cursor', '-webkit-grabbing');
                const state = this.state;
                state.manualMotorAngle(this.internalAngle);
            }
            handleSliderUp() {
                this.dial.setAttribute('cursor', '-webkit-grab');
                const state = this.state;
                state.manualMotorUp();
                this.internalAngle = 0;
                this.updateDial();
            }
            updateDial() {
                let angle = this.internalAngle;
                // Update dial position
                const radius = SLIDER_RADIUS;
                const dialRadius = 5;
                const x = Math.ceil((radius - dialRadius) * Math.sin(angle * Math.PI / 180)) + radius;
                const y = Math.ceil((radius - dialRadius) * -Math.cos(angle * Math.PI / 180)) + radius;
                this.dial.setAttribute('transform', `translate(${x}, ${y})`);
            }
            updateState() {
                if (!this.visible)
                    return;
                const node = this.state;
                const angle = node.getAngle() % 360;
                // Update reporter
                this.reporter.textContent = `${angle}°`;
            }
        }
        visuals.MotorSliderControl = MotorSliderControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        const SLIDER_HANDLE_HEIGHT = 26;
        const SLIDER_SIDE_PADDING = 6;
        class ProximitySliderControl extends visuals.ControlView {
            getInnerWidth() {
                return 111;
            }
            getInnerHeight() {
                return 192;
            }
            getReporterHeight() {
                return 38;
            }
            getSliderWidth() {
                return 62;
            }
            getSliderHeight() {
                return 131;
            }
            getMaxValue() {
                return 100;
            }
            updateState() {
                if (!this.visible)
                    return;
                const node = this.state;
                const percentage = node.getValue();
                const y = this.getSliderHeight() * percentage / this.getMaxValue();
                this.slider.setAttribute("transform", `translate(0, ${y - SLIDER_HANDLE_HEIGHT / 2})`);
                this.reporter.textContent = `${parseFloat((percentage).toString()).toFixed(0)}`; // Update reporter text
            }
            updateSliderValue(pt, parent, ev) {
                let cur = pxsim.svg.cursorPoint(pt, parent, ev);
                const bBox = this.rect.getBoundingClientRect();
                const height = bBox.height;
                let t = Math.max(0, Math.min(1, (height + bBox.top / this.scaleFactor - cur.y / this.scaleFactor) / height));
                const state = this.state;
                const v = Math.floor((1 - t) * (this.getMaxValue()));
                state.setPromixity(v);
            }
            getInnerView(parent, globalDefs) {
                let gid = "gradient-slider-" + this.getId();
                this.group = pxsim.svg.elt("g");
                this.gradient = visuals.createGradient(gid, this.getGradientDefinition());
                this.gradient.setAttribute('x1', '0%');
                this.gradient.setAttribute('y1', '0%');
                this.gradient.setAttribute('x2', '0%');
                this.gradient.setAttribute('y2', '100%');
                // this.gradient.setAttribute('gradientTransform', 'matrix(50, 0, 0, -110, 21949.45, 46137.67)');
                // this.gradient.setAttribute('gradientUnits', 'userSpaceOnUse');
                globalDefs.appendChild(this.gradient);
                this.group = pxsim.svg.elt("g");
                const reporterGroup = pxsim.svg.child(this.group, "g");
                reporterGroup.setAttribute("transform", `translate(${this.getWidth() / 2}, 20)`);
                this.reporter = pxsim.svg.child(reporterGroup, "text", {
                    'text-anchor': 'middle',
                    'x': 0,
                    'y': 0,
                    'class': 'sim-text number large inverted'
                });
                const sliderGroup = pxsim.svg.child(this.group, "g");
                sliderGroup.setAttribute("transform", `translate(${this.getInnerWidth() / 2 - this.getSliderWidth() / 2}, ${this.getReporterHeight()})`);
                const rect = pxsim.svg.child(sliderGroup, "rect", {
                    'x': SLIDER_SIDE_PADDING,
                    'y': 2,
                    'width': this.getSliderWidth() - SLIDER_SIDE_PADDING * 2,
                    'height': this.getSliderHeight(),
                    'style': `fill: url(#${gid})`
                });
                this.rect = rect;
                this.slider = pxsim.svg.child(sliderGroup, "g", { "transform": "translate(0, 0)" });
                const sliderInner = pxsim.svg.child(this.slider, "g");
                pxsim.svg.child(sliderInner, "rect", {
                    'width': this.getSliderWidth(),
                    'height': SLIDER_HANDLE_HEIGHT,
                    'rx': 2,
                    'ry': 2,
                    'style': 'fill: #f12a21'
                });
                pxsim.svg.child(sliderInner, "rect", {
                    'x': '0.5',
                    'y': '0.5',
                    'width': this.getSliderWidth() - 1,
                    'height': SLIDER_HANDLE_HEIGHT - 1,
                    'rx': 1.5,
                    'ry': 1.5,
                    'style': 'fill: none; stroke: #b32e29'
                });
                const dragSurface = pxsim.svg.child(this.group, "rect", {
                    x: 0,
                    y: 0,
                    width: this.getInnerWidth(),
                    height: this.getInnerHeight(),
                    opacity: 0,
                    cursor: '-webkit-grab'
                });
                let pt = parent.createSVGPoint();
                let captured = false;
                visuals.touchEvents(dragSurface, ev => {
                    if (captured && ev.clientY != undefined) {
                        ev.preventDefault();
                        this.updateSliderValue(pt, parent, ev);
                    }
                }, ev => {
                    captured = true;
                    if (ev.clientY != undefined) {
                        dragSurface.setAttribute('cursor', '-webkit-grabbing');
                        this.updateSliderValue(pt, parent, ev);
                    }
                }, () => {
                    captured = false;
                    dragSurface.setAttribute('cursor', '-webkit-grab');
                });
                return this.group;
            }
            getGradientDefinition() {
                return {
                    stops: [
                        { offset: 0, color: '#626262' },
                        { offset: 100, color: "#ddd" }
                    ]
                };
            }
        }
        visuals.ProximitySliderControl = ProximitySliderControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        let InfraredRemoteButton;
        (function (InfraredRemoteButton) {
            InfraredRemoteButton[InfraredRemoteButton["CenterBeacon"] = 1] = "CenterBeacon";
            InfraredRemoteButton[InfraredRemoteButton["TopLeft"] = 2] = "TopLeft";
            InfraredRemoteButton[InfraredRemoteButton["BottomLeft"] = 4] = "BottomLeft";
            InfraredRemoteButton[InfraredRemoteButton["TopRight"] = 8] = "TopRight";
            InfraredRemoteButton[InfraredRemoteButton["BottomRight"] = 16] = "BottomRight";
        })(InfraredRemoteButton || (InfraredRemoteButton = {}));
        class RemoteBeaconButtonsControl extends visuals.ControlView {
            constructor() {
                super(...arguments);
                this.id = Math.random().toString();
            }
            getInnerView() {
                this.group = pxsim.svg.elt("g");
                this.group.setAttribute("transform", `scale(0.9, 0.9)`);
                const xml = pxsim.visuals.normalizeXml(this.id, pxsim.visuals.REMOVE_SVG);
                const content = pxsim.svg.parseString(xml);
                this.group.appendChild(content);
                const btns = {
                    "centerbeacon": InfraredRemoteButton.CenterBeacon,
                    "topleft": InfraredRemoteButton.TopLeft,
                    "topright": InfraredRemoteButton.TopRight,
                    "bottomleft": InfraredRemoteButton.BottomLeft,
                    "bottomright": InfraredRemoteButton.BottomRight
                };
                Object.keys(btns).forEach(bid => {
                    const cid = btns[bid];
                    const bel = content.getElementById(pxsim.visuals.normalizeId(this.id, bid));
                    bel.setAttribute("class", "sim-button");
                    pxsim.pointerEvents.down.forEach(evid => bel.addEventListener(evid, ev => {
                        pxsim.ev3board().remoteState.setPressed(cid, true);
                    }));
                    bel.addEventListener(pxsim.pointerEvents.leave, ev => {
                        pxsim.ev3board().remoteState.setPressed(cid, false);
                    });
                    bel.addEventListener(pxsim.pointerEvents.up, ev => {
                        pxsim.ev3board().remoteState.setPressed(cid, false);
                    });
                });
                return this.group;
            }
            getInnerWidth() {
                return 80;
            }
            getInnerHeight() {
                return 123.773;
            }
        }
        visuals.RemoteBeaconButtonsControl = RemoteBeaconButtonsControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        const MAX_RATE = 40;
        const SLIDER_WIDTH = 70;
        // const SLIDER_HEIGHT = 78;
        class RotationSliderControl extends visuals.ControlView {
            getInnerView(parent, globalDefs) {
                this.group = pxsim.svg.elt("g");
                const sliderGroup = pxsim.svg.child(this.group, "g");
                sliderGroup.setAttribute("transform", `translate(10, 0)`);
                const rotationLine = pxsim.svg.child(sliderGroup, "g");
                pxsim.svg.child(rotationLine, "path", {
                    'transform': 'translate(7.11 -31.1)',
                    'd': 'M68.71,99.5l6.1-8S61.3,79.91,42.69,78.35,12,83.14,6.49,85.63a48.69,48.69,0,0,0-9.6,5.89L3.16,99.3S19.27,87.7,37.51,87.94,68.71,99.5,68.71,99.5Z',
                    'style': 'fill: #626262'
                });
                this.slider = pxsim.svg.child(sliderGroup, "g");
                const handleInner = pxsim.svg.child(sliderGroup, "g");
                pxsim.svg.child(this.slider, "circle", {
                    'cx': 9,
                    'cy': 50,
                    'r': 13,
                    'style': 'fill: #f12a21'
                });
                pxsim.svg.child(this.slider, "circle", {
                    'cx': 9,
                    'cy': 50,
                    'r': 12.5,
                    'style': 'fill: none; stroke: #b32e29'
                });
                this.rateText = pxsim.svg.child(this.group, "text", {
                    'x': this.getInnerWidth() / 2,
                    'y': SLIDER_WIDTH * 1.2,
                    'text-anchor': 'middle',
                    'dominant-baseline': 'middle',
                    'style': 'font-size: 16px',
                    'class': 'sim-text inverted number'
                });
                const dragSurface = pxsim.svg.child(this.group, "rect", {
                    x: 0,
                    y: 0,
                    width: this.getInnerWidth(),
                    height: this.getInnerHeight(),
                    opacity: 0,
                    cursor: '-webkit-grab'
                });
                let pt = parent.createSVGPoint();
                let captured = false;
                visuals.touchEvents(dragSurface, ev => {
                    if (captured && ev.clientX != undefined) {
                        ev.preventDefault();
                        this.updateSliderValue(pt, parent, ev);
                    }
                }, ev => {
                    captured = true;
                    if (ev.clientX != undefined) {
                        this.updateSliderValue(pt, parent, ev);
                    }
                }, () => {
                    captured = false;
                });
                return this.group;
            }
            getInnerWidth() {
                return SLIDER_WIDTH * 1.5;
            }
            updateState() {
                if (!this.visible) {
                    return;
                }
                const node = this.state;
                const rate = node.getRate();
                this.rateText.textContent = `${rate}°/s`;
                // cap rate at 40deg/s
                const percentage = 50 + Math.sign(rate) * Math.min(MAX_RATE, Math.abs(rate)) / MAX_RATE * 50;
                const x = SLIDER_WIDTH * percentage / 100;
                const y = Math.abs((percentage - 50) / 50) * 10;
                this.slider.setAttribute("transform", `translate(${x}, ${y})`);
            }
            updateSliderValue(pt, parent, ev) {
                let cur = pxsim.svg.cursorPoint(pt, parent, ev);
                const width = visuals.CONTROL_WIDTH; //DistanceSliderControl.SLIDER_HEIGHT;
                const bBox = this.content.getBoundingClientRect();
                let t = Math.max(0, Math.min(1, (width + bBox.left / this.scaleFactor - cur.x / this.scaleFactor) / width));
                t = -(t - 0.5) * 2; // [-1,1]
                this.state.setRate(MAX_RATE * t);
            }
        }
        visuals.RotationSliderControl = RotationSliderControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class SoundLevelControl extends visuals.ControlView {
            getInnerWidth() {
                return 111;
            }
            getInnerHeight() {
                return 192;
            }
            getReporterHeight() {
                return 38;
            }
            getSliderWidth() {
                return 62;
            }
            getSliderHeight() {
                return 131;
            }
            getMinValue(state) {
                if (state.getMode() == pxsim.NXTSoundSensorMode.Db)
                    return state.loudDb;
                else if (state.getMode() == pxsim.NXTSoundSensorMode.DbA)
                    return state.loudDbA;
                return 0;
            }
            getMaxValue(state) {
                if (state.getMode() == pxsim.NXTSoundSensorMode.RawDb || state.getMode() == pxsim.NXTSoundSensorMode.RawDbA) {
                    return 4095;
                }
                else if (state.getMode() == pxsim.NXTSoundSensorMode.Db) {
                    return state.silentDb;
                }
                else if (state.getMode() == pxsim.NXTSoundSensorMode.DbA) {
                    return state.silentDbA;
                }
                return 100;
            }
            updateState() {
                if (!this.visible)
                    return;
                const node = this.state;
                const value = node.getValue();
                let inverseValue = this.getMaxValue(node) - value + this.getMinValue(node);
                if (node.getMode() == pxsim.NXTSoundSensorMode.RawDb || node.getMode() == pxsim.NXTSoundSensorMode.RawDbA) {
                    inverseValue = pxsim.math.map(inverseValue, 0, 4095, 0, 100);
                    inverseValue = pxsim.math.clamp(0, 100, inverseValue);
                    pxsim.svg.setGradientValue(this.soundGradient, inverseValue + "%");
                    this.reporter.textContent = `${Math.floor(parseFloat(value.toString()))}`;
                }
                else if (node.getMode() == pxsim.NXTSoundSensorMode.Db) {
                    inverseValue = pxsim.math.map(inverseValue, node.silentDb, node.loudDb, 0, 100);
                    inverseValue = pxsim.math.clamp(0, 100, inverseValue);
                    pxsim.svg.setGradientValue(this.soundGradient, inverseValue + "%");
                    this.reporter.textContent = `${Math.floor(pxsim.math.map(parseFloat(value.toString()), this.getMaxValue(node), this.getMinValue(node), 0, 100))}%`;
                }
                else if (node.getMode() == pxsim.NXTSoundSensorMode.DbA) {
                    inverseValue = pxsim.math.map(inverseValue, node.silentDbA, node.loudDbA, 0, 100);
                    inverseValue = pxsim.math.clamp(0, 100, inverseValue);
                    pxsim.svg.setGradientValue(this.soundGradient, inverseValue + "%");
                    this.reporter.textContent = `${Math.floor(pxsim.math.map(parseFloat(value.toString()), this.getMaxValue(node), this.getMinValue(node), 0, 100))}%`;
                }
            }
            updateSoundLevel(pt, parent, ev) {
                const state = this.state;
                let cur = pxsim.svg.cursorPoint(pt, parent, ev);
                const bBox = this.rect.getBoundingClientRect();
                const height = bBox.height;
                let t = Math.max(0, Math.min(1, (height + bBox.top / this.scaleFactor - cur.y / this.scaleFactor) / height));
                if (state.getMode() == pxsim.NXTSoundSensorMode.Db || state.getMode() == pxsim.NXTSoundSensorMode.DbA) {
                    t = 1 - t;
                }
                state.setSound(this.getMinValue(state) + t * (this.getMaxValue(state) - this.getMinValue(state)));
            }
            getInnerView(parent, globalDefs) {
                this.group = pxsim.svg.elt("g");
                let gc = "gradient-sound-" + this.getPort();
                const prevSoundGradient = globalDefs.querySelector(`#${gc}`);
                this.soundGradient = prevSoundGradient ? prevSoundGradient : pxsim.svg.linearGradient(globalDefs, gc, false);
                pxsim.svg.setGradientValue(this.soundGradient, "5%");
                pxsim.svg.setGradientColors(this.soundGradient, "#1e293b", "#06b6d4");
                const reporterGroup = pxsim.svg.child(this.group, "g");
                reporterGroup.setAttribute("transform", `translate(${this.getWidth() / 2}, 20)`);
                this.reporter = pxsim.svg.child(reporterGroup, "text", {
                    'text-anchor': 'middle',
                    'x': 0,
                    'y': 0,
                    'class': 'sim-text number large inverted'
                });
                const sliderGroup = pxsim.svg.child(this.group, "g");
                sliderGroup.setAttribute("transform", `translate(${this.getWidth() / 2 - this.getSliderWidth() / 2}, ${this.getReporterHeight()})`);
                const rect = pxsim.svg.child(sliderGroup, "rect", {
                    "width": this.getSliderWidth(),
                    "height": this.getSliderHeight(),
                    "style": `fill: url(#${gc})`
                });
                this.rect = rect;
                let pt = parent.createSVGPoint();
                let captured = false;
                visuals.touchEvents(rect, ev => {
                    if (captured && ev.clientY) {
                        ev.preventDefault();
                        this.updateSoundLevel(pt, parent, ev);
                    }
                }, ev => {
                    captured = true;
                    if (ev.clientY) {
                        rect.setAttribute('cursor', '-webkit-grabbing');
                        this.updateSoundLevel(pt, parent, ev);
                    }
                }, () => {
                    captured = false;
                    rect.setAttribute('cursor', '-webkit-grab');
                });
                return this.group;
            }
        }
        visuals.SoundLevelControl = SoundLevelControl;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class BrickView extends visuals.ModuleView {
            constructor(xml, prefix, port) {
                super(xml, prefix, pxsim.NodeType.Brick, port);
                this.currentCanvasX = 178;
                this.currentCanvasY = 128;
                this.btnids = [];
                this.lastLightPattern = -1;
                this.lastLightAnimationId = undefined;
                this.pulse = 0;
            }
            buildDomCore() {
                // Setup buttons
                this.buttons = this.btnids.map(n => this.content.getElementById(this.normalizeId(n)));
                this.buttons.forEach(b => pxsim.U.addClass(b, "sim-button"));
                this.light = this.content.getElementById(this.normalizeId(BrickView.EV3_LIGHT_ID));
            }
            optimizeForLightMode() {
                this.content.getElementById(this.normalizeId('ev3_body_2')).style.fill = '#f1f1f1';
                this.content.getElementById(this.normalizeId('ev3_screen_grey')).style.fill = '#a8aaa8';
                this.content.getElementById(this.normalizeId('ev3_grey_buttom')).style.fill = '#a8aaa8';
                this.content.getElementById(this.normalizeId('btn_part_2')).style.fill = '#393939';
            }
            setStyleFill(svgId, fillUrl, lightFill) {
                const el = this.content.getElementById(svgId);
                if (el)
                    el.style.fill = pxsim.inLightMode() ? lightFill || BrickView.LIGHT_BLACK_COLOR : `url("#${fillUrl}")`;
            }
            hasClick() {
                return false;
            }
            updateState() {
                this.updateLight();
            }
            updateThemeCore() {
                let theme = this.theme;
                // svg.fill(this.buttons[0], theme.buttonUps[0]);
                // svg.fill(this.buttons[1], theme.buttonUps[1]);
                // svg.fill(this.buttons[2], theme.buttonUps[2]);
            }
            updateLight() {
                let state = pxsim.ev3board().getBrickNode().lightState;
                const lightPattern = state.lightPattern;
                if (lightPattern == this.lastLightPattern)
                    return;
                this.lastLightPattern = lightPattern;
                if (this.lastLightAnimationId) {
                    cancelAnimationFrame(this.lastLightAnimationId);
                    delete this.lastLightAnimationId;
                }
                switch (lightPattern) {
                    case 0: // LED_BLACK
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-black`));
                        //svg.fill(this.light, "#FFF");
                        break;
                    case 1: // LED_GREEN
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-green`), 'green');
                        //svg.fill(this.light, "#00ff00");
                        break;
                    case 2: // LED_RED
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-red`), 'red');
                        //svg.fill(this.light, "#ff0000");
                        break;
                    case 3: // LED_ORANGE
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-orange`), 'orange');
                        //svg.fill(this.light, "#FFA500");
                        break;
                    case 4: // LED_GREEN_FLASH
                        this.flashLightAnimation('green');
                        break;
                    case 5: // LED_RED_FLASH
                        this.flashLightAnimation('red');
                        break;
                    case 6: // LED_ORANGE_FLASH
                        this.flashLightAnimation('orange');
                        break;
                    case 7: // LED_GREEN_PULSE
                        this.pulseLightAnimation('green');
                        break;
                    case 8: // LED_RED_PULSE
                        this.pulseLightAnimation('red');
                        break;
                    case 9: // LED_ORANGE_PULSE
                        this.pulseLightAnimation('orange');
                        break;
                }
            }
            flashLightAnimation(id) {
                const pattern = this.lastLightPattern;
                let fps = 3;
                let now;
                let then = Date.now();
                let interval = 1000 / fps;
                let delta;
                let that = this;
                function draw() {
                    if (that.lastLightPattern != pattern)
                        return;
                    that.lastLightAnimationId = requestAnimationFrame(draw);
                    now = pxsim.U.now();
                    delta = now - then;
                    if (delta > interval) {
                        then = now - (delta % interval);
                        that.flashLightAnimationStep(id);
                    }
                }
                draw();
            }
            flashLightAnimationStep(id) {
                if (this.flash) {
                    this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-${id}`), id);
                }
                else {
                    this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-black`));
                }
                this.flash = !this.flash;
            }
            pulseLightAnimation(id) {
                const pattern = this.lastLightPattern;
                let fps = 8;
                let now;
                let then = Date.now();
                let interval = 1000 / fps;
                let delta;
                let that = this;
                function draw() {
                    if (that.lastLightPattern != pattern)
                        return;
                    that.lastLightAnimationId = requestAnimationFrame(draw);
                    now = pxsim.U.now();
                    delta = now - then;
                    if (delta > interval) {
                        // update time stuffs
                        then = now - (delta % interval);
                        that.pulseLightAnimationStep(id);
                    }
                }
                draw();
            }
            pulseLightAnimationStep(id) {
                switch (this.pulse) {
                    case 1:
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-black`));
                        break;
                    case 2:
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-black`));
                        break;
                    case 3:
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-black`));
                        break;
                    case 4:
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-black`));
                        break;
                    case 5:
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-${id}`), id);
                        break;
                    case 6:
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-${id}`), id);
                        break;
                    case 7:
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-black`));
                        break;
                    case 8:
                        this.setStyleFill(this.normalizeId(BrickView.EV3_LIGHT_ID), this.normalizeId(`linear-gradient-${id}`), id);
                        break;
                }
                this.pulse++;
                if (this.pulse == 9)
                    this.pulse = 0;
            }
            kill() {
                cancelAnimationFrame(this.lastLightAnimationId);
            }
            attachEvents() {
                let bpState = pxsim.ev3board().getBrickNode().buttonState;
                let stateButtons = bpState.buttons;
                this.buttons.forEach((btn, index) => {
                    let button = stateButtons[index];
                    pxsim.pointerEvents.down.forEach(evid => btn.addEventListener(evid, ev => {
                        button.setPressed(true);
                        pxsim.svg.fill(this.buttons[index], this.theme.buttonDown);
                    }));
                    btn.addEventListener(pxsim.pointerEvents.leave, ev => {
                        button.setPressed(false);
                        pxsim.svg.fill(this.buttons[index], this.theme.buttonUps[index]);
                    });
                    btn.addEventListener(pxsim.pointerEvents.up, ev => {
                        button.setPressed(false);
                        pxsim.svg.fill(this.buttons[index], this.theme.buttonUps[index]);
                    });
                });
            }
            getScreenBBox() {
                if (!this.content)
                    return undefined;
                const screen = this.content.getElementById(this.normalizeId(BrickView.EV3_SCREEN_ID));
                if (!screen)
                    return undefined;
                return screen.getBoundingClientRect();
            }
        }
        BrickView.EV3_SCREEN_ID = "ev3_screen";
        BrickView.EV3_LIGHT_ID = "btn_color";
        BrickView.LIGHT_BLACK_COLOR = '#6a6a6a';
        visuals.BrickView = BrickView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class BrickViewLandscape extends visuals.BrickView {
            constructor(port) {
                super(visuals.EV3_LANDSCAPE_SVG, "board-land", port);
                this.btnids = ["btn_up", "btn_enter", "btn_down", "btn_right", "btn_left"];
            }
            updateDimensions(width, height) {
                if (this.content) {
                    const currentWidth = this.getInnerWidth();
                    const currentHeight = this.getInnerHeight();
                    const newHeight = currentHeight / currentWidth * width;
                    const newWidth = currentWidth / currentHeight * height;
                    this.content.setAttribute('width', `${height > width ? width : newWidth}`);
                    this.content.setAttribute('height', `${height > width ? newHeight : height}`);
                }
            }
        }
        visuals.BrickViewLandscape = BrickViewLandscape;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class BrickViewPortrait extends visuals.BrickView {
            constructor(port) {
                super(visuals.EV3_SVG, "board", port);
                this.btnids = ["btn_up", "btn_enter", "btn_down", "btn_right", "btn_left", "btn_back"];
            }
        }
        visuals.BrickViewPortrait = BrickViewPortrait;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class SensorView extends visuals.ModuleView {
            constructor(xml, prefix, id, port) {
                super(xml, prefix, id, port);
                // Shown by default
                this.selected = true;
            }
            fadeWhenSelected() {
                return false;
            }
            hasBackground() {
                return true;
            }
        }
        visuals.SensorView = SensorView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./sensorView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        const LED_ID = 'color_sensor_white_big';
        const RGB_SEGMENT_COLORS = ['#F86262', '#00934B', '#0062DD'];
        class ColorSensorView extends visuals.SensorView {
            constructor(port) {
                super(pxsim.COLOR_SENSOR_SVG, "color", pxsim.NodeType.ColorSensor, port);
                this.rgbRings = [];
            }
            optimizeForLightMode() {
                this.content.getElementById(this.normalizeId('color_bigbox-2_path')).style.fill = '#a8aaa8';
            }
            getPaddingRatio() {
                return 1 / 4;
            }
            updateState() {
                super.updateState();
                const colorState = pxsim.ev3board().getInputNodes()[this.port];
                if (!colorState)
                    return;
                const mode = colorState.getMode();
                switch (mode) {
                    case pxsim.ColorSensorMode.Colors:
                    case pxsim.ColorSensorMode.RgbRaw:
                        this.updateSensorRgbVisual();
                        return;
                    case pxsim.ColorSensorMode.Reflected:
                    case pxsim.ColorSensorMode.RefRaw:
                        this.updateSensorLightVisual('#F86262');
                        return; // red
                    case pxsim.ColorSensorMode.Ambient:
                        this.updateSensorLightVisual('#67C3E2');
                        return; // light blue
                }
                this.updateSensorLightVisual('#ffffff');
            }
            updateSensorLightVisual(color) {
                const led = this.content.getElementById(this.normalizeId(LED_ID));
                if (!led)
                    return;
                for (let i = 0; i < this.rgbRings.length; i++) {
                    this.rgbRings[i].style.display = 'none';
                }
                led.style.stroke = color;
                led.style.strokeWidth = color !== '#ffffff' ? '2px' : '0px';
            }
            updateSensorRgbVisual() {
                const led = this.content.getElementById(this.normalizeId(LED_ID));
                if (!led)
                    return;
                this.ensureRgbRings(led);
                led.style.stroke = 'none';
                for (let i = 0; i < this.rgbRings.length; i++) {
                    this.rgbRings[i].style.display = '';
                }
            }
            ensureRgbRings(baseHole) {
                if (this.rgbRings.length > 0)
                    return;
                const parentNode = baseHole.parentElement;
                if (!parentNode)
                    return;
                const r = parseFloat(baseHole.getAttribute('r') || '3.35');
                const circumference = 2 * Math.PI * r;
                const segment = circumference / 3;
                const dashArray = `${segment.toFixed(2)} ${(circumference - segment).toFixed(2)}`;
                const startOffset = circumference / 4;
                for (let i = 0; i < 3; i++) {
                    const ring = baseHole.cloneNode(false);
                    ring.removeAttribute('id');
                    ring.style.fill = 'none';
                    ring.style.stroke = RGB_SEGMENT_COLORS[i];
                    ring.style.strokeWidth = '2px';
                    ring.style.strokeDasharray = dashArray;
                    ring.style.strokeDashoffset = `${(startOffset - i * segment).toFixed(2)}`;
                    ring.style.display = 'none';
                    parentNode.appendChild(ring);
                    this.rgbRings.push(ring);
                }
            }
        }
        visuals.ColorSensorView = ColorSensorView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./sensorView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class GyroSensorView extends visuals.SensorView {
            constructor(port) {
                super(pxsim.GYRO_SVG, "gyro", pxsim.NodeType.GyroSensor, port);
            }
            optimizeForLightMode() {
                this.content.getElementById(this.normalizeId('gyro_white_1')).style.fill = '#7B7B7B';
                this.content.getElementById(this.normalizeId('gyro_white_small_path')).style.fill = '#7B7B7B';
            }
            getPaddingRatio() {
                return 0.3;
            }
        }
        visuals.GyroSensorView = GyroSensorView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class InfraredView extends visuals.SensorView {
            constructor(port) {
                super(pxsim.INFRARED_SVG, "infrared", pxsim.NodeType.InfraredSensor, port);
            }
            optimizeForLightMode() {
                this.content.getElementById(this.normalizeId('path9245')).style.fill = '#f2f2f2';
            }
        }
        visuals.InfraredView = InfraredView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class MotorView extends visuals.ModuleView {
            constructor(xml, prefix, id, port, rotating_hole_id) {
                super(xml, prefix, id, port);
                this.rotating_hole_id = rotating_hole_id;
            }
            updateState() {
                super.updateState();
                const motorState = pxsim.ev3board().getMotors()[this.port];
                if (!motorState)
                    return;
                const speed = motorState.getSpeed();
                this.setMotorAngle(motorState.getAngle() % 360);
                this.setMotorLabel(speed);
            }
            setMotorAngle(angle) {
                const holeEl = this.content.getElementById(this.normalizeId(this.rotating_hole_id));
                this.renderMotorAngle(holeEl, angle);
            }
            getWiringRatio() {
                return 0.37;
            }
            setMotorLabel(speed, force) {
                if (!force && this.currentLabel === `${speed}`)
                    return;
                this.currentLabel = `${speed}`;
                if (!this.motorLabel) {
                    this.motorLabelGroup = pxsim.svg.child(this.content, "g");
                    this.motorLabel = pxsim.svg.child(this.motorLabelGroup, "text", { 'text-anchor': 'middle', 'x': '0', 'y': '0', 'class': 'sim-text number inverted' });
                }
                this.motorLabel.textContent = `${this.currentLabel}%`;
                this.positionMotorLabel();
            }
        }
        visuals.MotorView = MotorView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./moduleView.ts" />
/// <reference path="./motorView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class LargeMotorView extends visuals.MotorView {
            constructor(port) {
                super(pxsim.LARGE_MOTOR_SVG, "large-motor", pxsim.NodeType.LargeMotor, port, "hole");
            }
            updateState() {
                super.updateState();
                const motorState = pxsim.ev3board().getMotors()[this.port];
                if (!motorState)
                    return;
                const syncedMotor = motorState.getSynchedMotor();
                if ((syncedMotor || this.syncedMotor) && syncedMotor != this.syncedMotor) {
                    this.syncedMotor = syncedMotor;
                    if (this.syncedMotor) {
                        this.showSyncedLabel(motorState, syncedMotor);
                    }
                    else if (this.syncedLabelG) {
                        this.syncedLabelG.parentNode.removeChild(this.syncedLabelG);
                    }
                    this.setMotorLabel(motorState.getSpeed(), true);
                }
                this.setMotorLabel(motorState.getSpeed());
            }
            showSyncedLabel(motorNode, syncedMotor) {
                const a = String.fromCharCode('A'.charCodeAt(0) + motorNode.port);
                const b = String.fromCharCode('A'.charCodeAt(0) + syncedMotor.port);
                this.syncedLabelG = pxsim.svg.child(this.element, 'g', { 'transform': 'scale(0.5)' });
                pxsim.svg.child(this.syncedLabelG, 'rect', { 'rx': 15, 'ry': 15, 'x': 0, 'y': 0, 'width': 84, 'height': 34, 'fill': '#A8A9A8' });
                pxsim.svg.child(this.syncedLabelG, 'circle', { 'cx': 17, 'cy': 17, 'r': 15, 'fill': 'white' });
                const leftLabel = pxsim.svg.child(this.syncedLabelG, 'text', { 'transform': 'translate(11, 22)', 'class': 'no-drag', 'style': 'isolation: isolate;font-size: 16px;fill: #A8A9A8;font-family: ArialMT, Arial' });
                leftLabel.textContent = a;
                pxsim.svg.child(this.syncedLabelG, 'rect', { 'rx': 0, 'ry': 0, 'x': 37, 'y': 12, 'width': 10, 'height': 3, 'fill': '#ffffff' });
                pxsim.svg.child(this.syncedLabelG, 'rect', { 'rx': 0, 'ry': 0, 'x': 37, 'y': 18, 'width': 10, 'height': 3, 'fill': '#ffffff' });
                pxsim.svg.child(this.syncedLabelG, 'circle', { 'cx': 67, 'cy': 17, 'r': 15, 'fill': 'white' });
                const rightLabel = pxsim.svg.child(this.syncedLabelG, 'text', { 'transform': 'translate(61, 22)', 'class': 'no-drag', 'style': 'isolation: isolate;font-size: 16px;fill: #A8A9A8;font-family: ArialMT, Arial' });
                rightLabel.textContent = b;
            }
            renderMotorAngle(holeEl, angle) {
                const width = 35.92;
                const height = 35.9;
                const transform = `translate(45.000000, 1.000000) rotate(${angle} ${width / 2} ${height / 2})`;
                holeEl.setAttribute("transform", transform);
            }
            getWiringRatio() {
                return 0.37;
            }
            positionMotorLabel() {
                const hasSyncedLabel = this.syncedMotor;
                this.motorLabelGroup.setAttribute('transform', `translate(${hasSyncedLabel ? '15 35' : '25 15'})`);
                this.motorLabel.style.fontSize = '13px';
            }
        }
        visuals.LargeMotorView = LargeMotorView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class MediumMotorView extends visuals.MotorView {
            constructor(port) {
                super(visuals.MEDIUM_MOTOR_SVG, "medium-motor", pxsim.NodeType.MediumMotor, port, "medmotor_Hole");
            }
            optimizeForLightMode() {
                this.content.getElementById(this.normalizeId('medmotor_box_wgradient')).style.fill = '#a8aaa8';
            }
            getPaddingRatio() {
                return 1 / 8;
            }
            getWiringRatio() {
                return 0.5;
            }
            renderMotorAngle(holeEl, angle) {
                const width = 44.45;
                const height = 44.45;
                const transform = `translate(2 1.84) rotate(${angle} ${width / 2} ${height / 2})`;
                holeEl.setAttribute("transform", transform);
            }
            positionMotorLabel() {
                this.motorLabelGroup.setAttribute('transform', 'translate(25 13)');
                this.motorLabel.style.fontSize = '11px';
            }
        }
        visuals.MediumMotorView = MediumMotorView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./sensorView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class NXTLightSensorView extends visuals.SensorView {
            constructor(port) {
                super(pxsim.NXT_LIGHT_SENSOR_SVG, "nxt-light-sensor", pxsim.NodeType.NXTLightSensor, port);
            }
            optimizeForLightMode() {
                const box = this.content ? this.content.getElementById(this.normalizeId('box')) : null;
                if (box)
                    box.style.fill = '#a8aaa8';
            }
            getPaddingRatio() {
                return 1 / 4;
            }
            updateState() {
                super.updateState();
                const lightState = pxsim.ev3board().getInputNodes()[this.port];
                if (!lightState)
                    return;
                const mode = lightState.getMode();
                if (mode == pxsim.NXTLightSensorMode.ReflectedLightRaw
                    || mode == pxsim.NXTLightSensorMode.ReflectedLight) {
                    this.updateSensorLightVisual(true);
                }
                else {
                    this.updateSensorLightVisual(false);
                }
            }
            updateSensorLightVisual(enable) {
                const sensorHole = this.content.getElementById(this.normalizeId('led'));
                if (enable) {
                    sensorHole.style.stroke = "#eb0c0c";
                    sensorHole.style.strokeWidth = '10px';
                }
                else {
                    sensorHole.style.stroke = "none";
                    sensorHole.style.strokeWidth = "0";
                }
            }
        }
        visuals.NXTLightSensorView = NXTLightSensorView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./sensorView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class NXTSoundSensorView extends visuals.SensorView {
            constructor(port) {
                super(pxsim.NXT_SOUND_SENSOR_SVG, "nxt-sound-sensor", pxsim.NodeType.NXTSoundSensor, port);
            }
            optimizeForLightMode() {
                const box = this.content ? this.content.getElementById(this.normalizeId('box')) : null;
                if (box)
                    box.style.fill = '#a8aaa8';
            }
            getPaddingRatio() {
                return 1 / 4;
            }
            updateState() {
                super.updateState();
            }
        }
        visuals.NXTSoundSensorView = NXTSoundSensorView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class NXTTouchSensorView extends visuals.ModuleView {
            constructor(port) {
                super(pxsim.NXT_TOUCH_SENSOR_SVG, "nxt-touch-sensor", pxsim.NodeType.NXTTouchSensor, port);
            }
            optimizeForLightMode() {
                const box = this.content ? this.content.getElementById(this.normalizeId('box')) : null;
                if (box)
                    box.style.fill = '#a8aaa8';
            }
            getPaddingRatio() {
                return 1 / 4;
            }
            hasClick() {
                return false;
            }
            attachEvents() {
                this.content.style.cursor = "pointer";
                const normId = this.normalizeId('touch-pad-shadow');
                this.shadowElement = (this.content.getElementById(normId)
                    || this.content.querySelector(`[id*="touch-pad-shadow"]`)
                    || this.content.querySelector('#touch-pad-shadow'));
                if (this.shadowElement) {
                    this.shadowElement.style.opacity = '0';
                    this.shadowElement.style.pointerEvents = 'none';
                    this.shadowElement.style.transition = 'opacity 0.08s ease';
                }
                const state = pxsim.ev3board().getSensor(this.port, 1 /* DAL.DEVICE_TYPE_NXT_TOUCH */);
                pxsim.pointerEvents.down.forEach(evid => this.content.addEventListener(evid, ev => {
                    this.setPressed(true);
                    if (state)
                        state.setPressed(true);
                }));
                this.content.addEventListener(pxsim.pointerEvents.leave, ev => {
                    this.setPressed(false);
                    if (state)
                        state.setPressed(false);
                });
                this.content.addEventListener(pxsim.pointerEvents.up, ev => {
                    this.setPressed(false);
                    if (state)
                        state.setPressed(false);
                });
            }
            setPressed(pressed) {
                if (!this.shadowElement)
                    return;
                this.shadowElement.style.opacity = pressed ? '1' : '0';
            }
        }
        visuals.NXTTouchSensorView = NXTTouchSensorView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./moduleView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class TouchSensorView extends visuals.ModuleView {
            constructor(port) {
                super(visuals.TOUCH_SENSOR_SVG, "touch", pxsim.NodeType.TouchSensor, port);
            }
            optimizeForLightMode() {
                this.content.getElementById(this.normalizeId('touch_box_2-2')).style.fill = '#a8aaa8';
            }
            getPaddingRatio() {
                return 1 / 4;
            }
            hasClick() {
                return false;
            }
            setAttribute(svgId, attribute, value) {
                const el = this.content.getElementById(svgId);
                if (el)
                    el.setAttribute(attribute, value);
            }
            setStyleFill(svgId, fillUrl, lightFill) {
                const el = this.content.getElementById(svgId);
                if (el)
                    el.style.fill = pxsim.inLightMode() ? lightFill : `url("#${fillUrl}")`;
            }
            attachEvents() {
                this.content.style.cursor = "pointer";
                const btn = this.content;
                const state = pxsim.ev3board().getSensor(this.port, 16 /* DAL.DEVICE_TYPE_TOUCH */);
                pxsim.pointerEvents.down.forEach(evid => btn.addEventListener(evid, ev => {
                    this.setPressed(true);
                    state.setPressed(true);
                }));
                btn.addEventListener(pxsim.pointerEvents.leave, ev => {
                    this.setPressed(false);
                    state.setPressed(false);
                });
                btn.addEventListener(pxsim.pointerEvents.up, ev => {
                    this.setPressed(false);
                    state.setPressed(false);
                });
            }
            setPressed(pressed) {
                if (pressed) {
                    for (let i = 0; i < 4; i++) {
                        this.setStyleFill(`${this.normalizeId(TouchSensorView.RECT_ID[i])}`, `${this.normalizeId(TouchSensorView.TOUCH_GRADIENT_PRESSED[i])}`, TouchSensorView.LIGHT_TOUCH_BLACK_COLOR);
                    }
                }
                else {
                    for (let i = 0; i < 4; i++) {
                        this.setStyleFill(`${this.normalizeId(TouchSensorView.RECT_ID[i])}`, `${this.normalizeId(TouchSensorView.TOUCH_GRADIENT_UNPRESSED[i])}`, TouchSensorView.LIGHT_TOUCH_RED_COLOR);
                    }
                }
            }
        }
        TouchSensorView.RECT_ID = ["touch_gradient4", "touch_gradient3", "touch_gradient2", "touch_gradient1"];
        TouchSensorView.TOUCH_GRADIENT_UNPRESSED = ["linear-gradient-2", "linear-gradient-3", "linear-gradient-4", "linear-gradient-5"];
        TouchSensorView.TOUCH_GRADIENT_PRESSED = ["linear-gradient-6", "linear-gradient-7", "linear-gradient-8", "linear-gradient-9"];
        TouchSensorView.LIGHT_TOUCH_BLACK_COLOR = '#000';
        TouchSensorView.LIGHT_TOUCH_RED_COLOR = '#d42715';
        visuals.TouchSensorView = TouchSensorView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
/// <reference path="./sensorView.ts" />
var pxsim;
(function (pxsim) {
    var visuals;
    (function (visuals) {
        class UltrasonicSensorView extends visuals.SensorView {
            constructor(port) {
                super(pxsim.ULTRASONIC_SVG, "ultrasonic", pxsim.NodeType.UltrasonicSensor, port);
            }
        }
        visuals.UltrasonicSensorView = UltrasonicSensorView;
    })(visuals = pxsim.visuals || (pxsim.visuals = {}));
})(pxsim || (pxsim = {}));
