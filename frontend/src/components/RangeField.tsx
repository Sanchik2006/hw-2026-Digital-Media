//公共的滑块组件
import styles from "./Options.module.css";

interface Props {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    onChange: (value: number) => void;
}

export default function RangeField({
    label,
    value,
    min,
    max,
    step = 1,
    unit = "",//单位
    onChange,
}: Props) {
    return (
        <label className={styles.rangeField}>
            <span className={styles.rangeHeader}>
                <span>{label}</span>
                <span>{value}{unit}</span>
            </span>

            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={e =>
                    onChange(Number(e.target.value))
                }
            />
        </label>
    );
}