class DeviceLevel {
    constructor(name, value) {
        this.Name = name;
        this.Value = value;
    }
}
const DEVICELEVEL_0 = new DeviceLevel("0", 0);
const DEVICELEVEL_1 = new DeviceLevel("1", 1);
const DEVICELEVEL_2 = new DeviceLevel("2", 2);

class DeviceGroup {
    constructor(name, value) {
        this.Name = name;
        this.Value = value;
    }
}
const DEVICEGROUP_IIA = new DeviceGroup("IIA", 0);
const DEVICEGROUP_IIB = new DeviceGroup("IIB", 1);
const DEVICEGROUP_IIC = new DeviceGroup("IIC", 2);
const DEVICEGROUP_II = new DeviceGroup("II", 3);

class DeviceTempClass {
    constructor(name, value) {
        this.Name = name;
        this.Value = value;
    }
}
const DEVICETEMPCLASS_T1 = new DeviceTempClass("T1", 1);
const DEVICETEMPCLASS_T2 = new DeviceTempClass("T2", 2);
const DEVICETEMPCLASS_T3 = new DeviceTempClass("T3", 3);
const DEVICETEMPCLASS_T4 = new DeviceTempClass("T4", 4);
const DEVICETEMPCLASS_T5 = new DeviceTempClass("T5", 5);
const DEVICETEMPCLASS_T6 = new DeviceTempClass("T6", 6);

//Виды взрывозащиты по уровням (СП 423, табл. 5.3; ГОСТ 31610.0-2019) - так же, как в задачнике Supervision.
//Современная маркировка: уровень + Ex + виды с буквой уровня + подгруппа + Т-класс + EPL, например "1Ex db eb IIB T4 Gb".
//Старая маркировка (ГОСТ 30852.0-2002 и ранее) - без пробелов и EPL, например "1ExdIIBT4"; только для уровней 0 и 1.
const MODERN_TYPES = [
    ["ia", "ma"],
    ["db", "eb", "ib", "mb", "pxb", "pyb", "ob", "q"],
    ["ec", "ic", "mc", "pzc"]
];
const OLD_TYPES = [
    ["ia"],
    ["d", "e", "ib", "p", "o", "q"]
];
const EPL_BY_LEVEL = ["Ga", "Gb", "Gc"];
const OLD_MARKING_SHARE = 0.2;

class DeviceCheckTask extends ManyInManyTest {
    DeviceLevel = DEVICELEVEL_0;
    DeviceProtectionTypes = [];
    DeviceGroup = DEVICEGROUP_II;
    DeviceTempClass = DEVICETEMPCLASS_T1;
    Marking = "";

    constructor(containerId, correctOptions) {
        super(containerId, [
            "соответствует",
            "не соответствует по классу зоны",
            "не соответствует по категории ВОС",
            "не соответствует по группе ВОС"
        ], correctOptions);
    }

    //levels - уровни взрывозащиты, из которых выбирается маркировка
    GenerateMarking(levels) {
        const oldLevels = levels.filter(l => l < 2);
        const isOld = oldLevels.length > 0 && Math.random() < OLD_MARKING_SHARE;
        const level = GetRandom(isOld ? oldLevels : levels);
        this.DeviceLevel = [DEVICELEVEL_0, DEVICELEVEL_1, DEVICELEVEL_2][level];

        //для уровня 0 - один вид, для уровней 1 и 2 - один или два (из часто сочетаемых d, e, i, m)
        const allTypes = isOld ? OLD_TYPES[level] : MODERN_TYPES[level];
        const n = level == 0 ? 1 : 1 + Math.round(Math.random());
        const typesForSelect = n == 2 ? allTypes.filter(t => "deim".includes(t.charAt(0))) : allTypes;
        let types = [];
        while (types.length < n) {
            const t = GetRandom(typesForSelect);
            if (!types.includes(t)) types.push(t);
        }
        this.DeviceProtectionTypes = types;

        //для видов d и i подгруппа обязательна
        const needSubgroup = types.some(t => t.charAt(0) == "d" || t.charAt(0) == "i");
        this.DeviceGroup = GetRandom(needSubgroup
            ? [DEVICEGROUP_IIA, DEVICEGROUP_IIB, DEVICEGROUP_IIC]
            : [DEVICEGROUP_II, DEVICEGROUP_IIA, DEVICEGROUP_IIB, DEVICEGROUP_IIC]);
        this.DeviceTempClass = GetRandom([DEVICETEMPCLASS_T1, DEVICETEMPCLASS_T2, DEVICETEMPCLASS_T3, DEVICETEMPCLASS_T4, DEVICETEMPCLASS_T5, DEVICETEMPCLASS_T6]);

        this.Marking = isOld
            ? `${level}Ex${types.join("")}${this.DeviceGroup.Name}${this.DeviceTempClass.Name}`
            : `${level}Ex ${types.join(" ")} ${this.DeviceGroup.Name} ${this.DeviceTempClass.Name} ${EPL_BY_LEVEL[level]}`;
    }

    //классу зоны АЗС (В-Iг по ПУЭ, 2 по ФЗ-123) соответствуют уровни 0, 1 и 2
    SetCorrectOptions(substanceCategory, substanceGroup) {
        let correctOptions = [];
        if (this.DeviceGroup.Value < substanceCategory.Value)
            correctOptions.push("не соответствует по категории ВОС");
        if (this.DeviceTempClass.Value < substanceGroup.Value)
            correctOptions.push("не соответствует по группе ВОС");
        if (correctOptions.length == 0)
            correctOptions.push("соответствует");
        this.CorrectOptions = correctOptions;
    }
}