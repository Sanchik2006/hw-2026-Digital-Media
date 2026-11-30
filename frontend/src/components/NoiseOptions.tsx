import type { NoiseParams } from "@/types/pipeline";
import { DEFAULT_NOISE } from "@/lib/config";

import RangeField from "./RangeField";
import styles from "./Options.module.css";

interface Props {
    value: NoiseParams | null;
    onChange: (value: NoiseParams | null) => void;
}

export default function NoiseOptions({
    value,
    onChange,
}: Props) {
    return (
        <section className={styles.section}>
            <label className={styles.sectionTitle}>
                <input
                    type="checkbox"
                    checked={value !== null}
                    onChange={e =>
                        onChange(
                            e.target.checked
                                ? { ...DEFAULT_NOISE }
                                : null
                        )
                    }
                />
                噪点与色偏
            </label>

            {value && (
                <>
                    <RangeField
                        label="噪点与模糊"
                        value={value.package_level}
                        min={0}
                        max={1}
                        step={0.01}
                        onChange={v =>
                            onChange({
                                ...value,
                                package_level: v,
                            })
                        }
                    />

                    <RangeField
                        label="绿色偏移"
                        value={value.green_level ?? 0}
                        min={0}
                        max={1}
                        step={0.01}
                        onChange={v =>
                            onChange({
                                ...value,
                                green_level: v,
                            })
                        }
                    />
                </>
            )}
        </section>
    );
}