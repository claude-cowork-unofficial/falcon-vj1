class FalconVJ1EIS extends BaseInstrument {
    get templateID() { return "FalconVJ1EIS"; }
    get isInteractive() { return false; }
    connectedCallback() {
        super.connectedCallback();
        this.el = {};
        for (const id of ["eisroot", "n1lfill", "n1rfill", "n1l", "n1r", "egtl", "egtr", "ffl", "ffr", "fuel", "hyd", "noz", "nozfill", "gn", "gl", "gr"]) {
            this.el[id] = this.querySelector("#" + id);
        }
    }
    txt(id, v) {
        const e = this.el[id];
        if (e && e.textContent !== v) {
            e.textContent = v;
        }
    }
    gear(id, pct) {
        const e = this.el[id];
        if (!e) {
            return;
        }
        const cls = pct > 99 ? "g down" : (pct > 1 ? "g moving" : "g");
        if (e.className !== cls) {
            e.className = cls;
        }
    }
    Update() {
        super.Update();
        if (!this.el || !this.el.eisroot) {
            return;
        }
        const power = SimVar.GetSimVarValue("ELECTRICAL MAIN BUS VOLTAGE", "volts") > 18;
        this.el.eisroot.style.visibility = power ? "visible" : "hidden";
        if (!power) {
            return;
        }
        const n1l = SimVar.GetSimVarValue("TURB ENG N1:1", "percent");
        const n1r = SimVar.GetSimVarValue("TURB ENG N1:2", "percent");
        this.el.n1lfill.style.height = Math.max(0, Math.min(274, n1l / 105 * 274)).toFixed(0) + "px";
        this.el.n1rfill.style.height = Math.max(0, Math.min(274, n1r / 105 * 274)).toFixed(0) + "px";
        this.txt("n1l", Math.round(n1l).toString());
        this.txt("n1r", Math.round(n1r).toString());
        this.txt("egtl", Math.round(SimVar.GetSimVarValue("GENERAL ENG EXHAUST GAS TEMPERATURE:1", "celsius")).toString());
        this.txt("egtr", Math.round(SimVar.GetSimVarValue("GENERAL ENG EXHAUST GAS TEMPERATURE:2", "celsius")).toString());
        this.txt("ffl", Math.round(SimVar.GetSimVarValue("TURB ENG FUEL FLOW PPH:1", "pounds per hour")).toString());
        this.txt("ffr", Math.round(SimVar.GetSimVarValue("TURB ENG FUEL FLOW PPH:2", "pounds per hour")).toString());
        this.txt("fuel", Math.round(SimVar.GetSimVarValue("FUEL TOTAL QUANTITY WEIGHT", "pounds")).toString());
        this.txt("hyd", Math.round(SimVar.GetSimVarValue("HYDRAULIC PRESSURE:1", "psi")).toString());
        const noz = SimVar.GetSimVarValue("L:FALCONVJ1_noz", "number");
        this.txt("noz", Math.round(noz).toString());
        this.el.nozfill.style.width = Math.max(0, Math.min(524, noz / 90 * 524)).toFixed(0) + "px";
        this.gear("gn", SimVar.GetSimVarValue("GEAR CENTER POSITION", "percent"));
        this.gear("gl", SimVar.GetSimVarValue("GEAR LEFT POSITION", "percent"));
        this.gear("gr", SimVar.GetSimVarValue("GEAR RIGHT POSITION", "percent"));
    }
}
registerInstrument("falconvj1-eis", FalconVJ1EIS);
