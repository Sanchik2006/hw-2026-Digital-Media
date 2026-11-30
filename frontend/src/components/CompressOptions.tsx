import type { CompressParams } from "@/types/pipeline";

import RangeField from "./RangeField";
import styles from "./Options.module.css";

interface Props {
    value: CompressParams | null;
    onChange: (value: CompressParams | null) => void;
}

export default function CompressOptions({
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
                                ? { age: 15 }
                                : null
                        )
                    }
                />
                图像压缩
            </label>

            {value && (
                <RangeField
                    label="压缩程度"
                    value={value.age}
                    min={1}
                    max={50}
                    onChange={age => onChange({ age })}
                />
            )}
        </section>
    );
}