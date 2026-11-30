import type { RotateParams } from "@/types/pipeline";
import { DEFAULT_ROTATE } from "@/lib/config";

import RangeField from "./RangeField";
import styles from "./Options.module.css";

interface Props {
    value: RotateParams | null;
    onChange: (value: RotateParams | null) => void;
}

export default function RotateOptions({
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
                                ? { ...DEFAULT_ROTATE }
                                : null
                        )
                    }
                />
                旋转与翻转
            </label>

            {value && (
                <>
                    <RangeField
                        label="旋转角度"
                        value={value.angle ?? 0}
                        min={0}
                        max={360}
                        unit="°"
                        onChange={angle =>
                            onChange({ ...value, angle })
                        }
                    />

                    <div className={styles.inline}>
                        <label>
                            <input
                                type="radio"
                                name="rotate-direction"
                                checked={value.clockwise !== false}
                                onChange={() =>
                                    onChange({
                                        ...value,
                                        clockwise: true,
                                    })
                                }
                            />
                            顺时针
                        </label>

                        <label>
                            <input
                                type="radio"
                                name="rotate-direction"
                                checked={value.clockwise === false}
                                onChange={() =>
                                    onChange({
                                        ...value,
                                        clockwise: false,
                                    })
                                }
                            />
                            逆时针
                        </label>
                    </div>

                    <label>
                        <input
                            type="checkbox"
                            checked={value.flip_horizontal ?? false}
                            onChange={e =>
                                onChange({
                                    ...value,
                                    flip_horizontal: e.target.checked,
                                })
                            }
                        />
                        水平翻转
                    </label>

                    <label>
                        <input
                            type="checkbox"
                            checked={value.flip_vertical ?? false}
                            onChange={e =>
                                onChange({
                                    ...value,
                                    flip_vertical: e.target.checked,
                                })
                            }
                        />
                        垂直翻转
                    </label>

                    <label>
                        <input
                            type="checkbox"
                            checked={value.expand ?? true}
                            onChange={e =>
                                onChange({
                                    ...value,
                                    expand: e.target.checked,
                                })
                            }
                        />
                        扩展画布
                    </label>
                </>
            )}
        </section>
    );
}