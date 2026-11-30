import type {
    EditorMode,
    PresetName,
} from "@/types/pipeline";

import { PRESET_LABELS } from "@/lib/config";
import RangeField from "./RangeField";
import styles from "./Options.module.css";

interface Props {
    mode: EditorMode;
    age: number;
    presetName: PresetName;
    isCustom: boolean;
    onModeChange: (mode: EditorMode) => void;
    onAgeChange: (age: number) => void;
    onPresetChange: (name: PresetName) => void;
    onCustomChange: (enabled: boolean) => void;
}

export default function BasicOptions({
    mode,
    age,
    presetName,
    isCustom,
    onModeChange,
    onAgeChange,
    onPresetChange,
    onCustomChange,
}: Props) {
    return (
        <section className={styles.section}>
            <div className="">
                <label>
                    <input
                        type="radio"
                        name="editor-mode"
                        checked={mode === "preset"}
                        onChange={() => onModeChange("preset")}
                    />
                    预设配方
                </label>
                <label>
                    <input
                        type="radio"
                        name="editor-mode"
                        checked={mode === "year"}
                        onChange={() => onModeChange("year")}
                    />
                    流传年份
                </label>
                <label style={{ marginLeft: "50px" }}>
                    <input
                        type="checkbox"
                        checked={isCustom}
                        onChange={e =>
                            onCustomChange(e.target.checked)
                        }
                    />
                    高级
                </label>
            </div>

            {mode === "year" && (
                <RangeField
                    label="做旧年份"
                    value={age}
                    min={0}
                    max={50}
                    unit=" 年"
                    onChange={onAgeChange}
                />
            )}

            {mode === "preset" && (
                <div>
                    <p>包浆程度</p>

                    {(
                        Object.keys(PRESET_LABELS) as PresetName[]
                    ).map(name => (
                        <label key={name}>
                            <input
                                type="radio"
                                name="preset-name"
                                checked={presetName === name}
                                onChange={() =>
                                    onPresetChange(name)
                                }
                            />
                            {PRESET_LABELS[name]}
                        </label>
                    ))}
                </div>
            )}
        </section>
    );
}