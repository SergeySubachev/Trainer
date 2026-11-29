class EngineCheckTask extends DeviceCheckTask {
    constructor(containerId, substanceCategory = SUBSTANCE_IIA, substanceGroup = SUBSTANCE_T1) {
        super(containerId, []);
        this.GenerateMarking([0, 1, 2]);
        this.SetCorrectOptions(substanceCategory, substanceGroup);
    }

    Init() {
        super.Init();
        document.getElementById("divImageEngineMarking").innerText = this.Marking;
        document.getElementById("spanEngineMarking").innerText = this.Marking;
    }
}