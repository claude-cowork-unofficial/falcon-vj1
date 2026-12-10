class FalconVJ1HUD extends BaseInstrument {
    constructor() {
        super();
        this.built = false;
    }
    get templateID() { return "FalconVJ1HUD"; }
    get isInteractive() { return false; }
    connectedCallback() {
        super.connectedCallback();
        const ids = ["hudroot", "horizon", "sky", "earth", "ladder", "spd", "mach", "alt", "vs", "hdg", "mode", "noz", "hint", "thr", "n1a", "n1b", "flaps", "gear", "fuel", "gf"];
        this.el = {};
        for (const id of ids) {
            this.el[id] = this.querySelector("#" + id);
        }
        this.buildLadder();
    }
    buildLadder() {
        if (!this.el.ladder || this.built) {
            return;
        }
        for (let d = -30; d <= 30; d += 10) {
            if (d === 0) {
                continue;
            }
            const r = document.createElement("div");
            r.className = "rung";
            r.style.top = (300 - d * 10) + "px";
            r.innerHTML = "<span>" + Math.abs(d) + "</span>";
            this.el.ladder.appendChild(r);
        }
        this.built = true;
    }
    txt(id, v) {
        const e = this.el[id];
        if (e && e.textContent !== v) {
            e.textContent = v;
        }
    }
    Update() {
        super.Update();
        if (!this.el || !this.el.hudroot) {
            return;
        }
        const power = SimVar.GetSimVarValue("ELECTRICAL MAIN BUS VOLTAGE", "volts") > 18;
        this.el.hudroot.style.visibility = power ? "visible" : "hidden";
        if (!power) {
            return;
        }
        const ias = SimVar.GetSimVarValue("AIRSPEED INDICATED", "knots");
        const mach = SimVar.GetSimVarValue("AIRSPEED MACH", "mach");
        const alt = SimVar.GetSimVarValue("INDICATED ALTITUDE", "feet");
        const vs = SimVar.GetSimVarValue("VERTICAL SPEED", "feet per minute");
        const hdg = SimVar.GetSimVarValue("PLANE HEADING DEGREES MAGNETIC", "degrees");
        const pitch = -SimVar.GetSimVarValue("PLANE PITCH DEGREES", "degrees");
        const bank = SimVar.GetSimVarValue("PLANE BANK DEGREES", "degrees");
        const noz = SimVar.GetSimVarValue("L:FALCONVJ1_noz", "number");
        const thr = SimVar.GetSimVarValue("GENERAL ENG THROTTLE LEVER POSITION:1", "percent");
        const n1a = SimVar.GetSimVarValue("TURB ENG N1:1", "percent");
        const n1b = SimVar.GetSimVarValue("TURB ENG N1:2", "percent");
        const flapIdx = SimVar.GetSimVarValue("FLAPS HANDLE INDEX", "number");
        const gearDown = SimVar.GetSimVarValue("GEAR HANDLE POSITION", "bool");
        const fuel = SimVar.GetSimVarValue("FUEL TOTAL QUANTITY WEIGHT", "pounds");
        const gf = SimVar.GetSimVarValue("G FORCE", "GForce");

        this.txt("spd", Math.max(0, Math.round(ias)).toString());
        this.txt("mach", mach.toFixed(2));
        this.txt("alt", (Math.round(alt / 10) * 10).toString());
        this.txt("vs", (Math.round(vs / 10) * 10).toString());
        let h = Math.round(hdg) % 360;
        if (h <= 0) { h += 360; }
        this.txt("hdg", ("00" + h).slice(-3));
        this.txt("noz", Math.round(noz).toString());
        this.txt("thr", Math.round(thr).toString());
        this.txt("n1a", Math.round(n1a).toString());
        this.txt("n1b", Math.round(n1b).toString());
        this.txt("flaps", ["UP", "15", "30", "VTOL"][Math.max(0, Math.min(3, Math.round(flapIdx)))]);
        this.txt("gear", gearDown ? "DOWN" : "UP");
        this.txt("fuel", Math.round(fuel).toString());
        this.txt("gf", gf.toFixed(1));

        let mode = "CONV";
        let cls = "";
        let hint = "";
        if (noz > 85) {
            mode = "VTOL";
            cls = "vtol";
            hint = "THROTTLE 50% = HOLD HEIGHT   ABOVE = CLIMB   BELOW = SINK";
        } else if (noz > 1) {
            mode = "TRANSITION";
            cls = "trans";
            hint = "NOZZLES MOVING";
        } else if (flapIdx >= 2) {
            hint = "FLAPS 30 - STALL ABOUT 70 KT";
        }
        this.txt("mode", mode);
        this.txt("hint", hint);
        if (this.el.mode.className !== cls) {
            this.el.mode.className = cls;
        }
        // attitude: 10 px per degree
        const shift = Math.max(-60, Math.min(60, pitch)) * 10;
        const t = "rotate(" + (-bank).toFixed(1) + "deg) translateY(" + shift.toFixed(0) + "px)";
        this.el.sky.style.transformOrigin = "600px " + (900 + 300) + "px";
        this.el.earth.style.transformOrigin = "600px 0px";
        this.el.ladder.style.transformOrigin = "600px 300px";
        this.el.sky.style.transform = t;
        this.el.earth.style.transform = t;
        this.el.ladder.style.transform = t;
    }
}
registerInstrument("falconvj1-hud", FalconVJ1HUD);
