class LampCheckTask extends DeviceCheckTask {
    constructor(containerId, substanceCategory = SUBSTANCE_IIA, substanceGroup = SUBSTANCE_T1) {
        super(containerId, []);
        this.GenerateMarking([1, 2]);
        this.SetCorrectOptions(substanceCategory, substanceGroup);
    }

    Init() {
        super.Init();
        document.getElementById("divImageLampMarking").innerText = this.Marking;
        document.getElementById("spanLampMarking").innerText = this.Marking;
    }
}