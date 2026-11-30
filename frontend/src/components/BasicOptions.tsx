//基础配方组件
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
    onCustomChange: (enabeld: boolean) => void;
}

export default function BasicOptions({
    mode, age, presetName, isCustom, onModeChange, onAgeChange, onPresetChange, onCustomChange
}: Props) {
    return (
        <section className={styles.section}>
            <h2>基础选项</h2>

            <div className={styles.inline}>
                <label>
                    <input
                        type="radio"
                        name="editor-mode"
                        checked={mode === "year"}
                        onChange={() => onModeChange("year")}
                    />
                    流传年份
                </label>

                <label>
                    <input
                        type="radio"
                        name="editor-mode"
                        checked={mode === "preset"}
                        onChange={() => onModeChange("preset")}
                    />
                    固定程度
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
                <div className={styles.presetGrid}>
                    {(
                        Object.keys(PRESET_LABELS) as PresetName[]
                    ).map(name => (
                        <button
                            key={name}
                            className={
                                presetName === name
                                    ? styles.active
                                    : ""
                            }
                            onClick={() => onPresetChange(name)}
                        >
                            {PRESET_LABELS[name]}
                        </button>
                    ))}
                </div>
            )}

            <label className={styles.customToggle}>
                <input
                    type="checkbox"
                    checked={isCustom}
                    onChange={e =>
                        onCustomChange(e.target.checked)
                    }
                />
                自定义选项
            </label>
        </section>
    )
}