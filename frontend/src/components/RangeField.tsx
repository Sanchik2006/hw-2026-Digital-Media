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
    unit = "",
    onChange,
}: Props) {
    return (
        <label className={styles.rangeField}>
            <span>{label}</span>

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

            <span>{value}{unit}</span>
        </label>
    );
}