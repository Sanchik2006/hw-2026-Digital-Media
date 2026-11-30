import type { RemoveParams } from "@/types/pipeline";
import { DEFAULT_REMOVE } from "@/lib/config";

import RangeField from "./RangeField";
import styles from "./Options.module.css";

interface Props {
    value: RemoveParams | null;
    onChange: (value: RemoveParams | null) => void;
    selecting: boolean;
    onSelectingChange: (value: boolean) => void;
}

const DETECT_FIELDS = [
    { key: "v_thresh", label: "亮度", min: 0, max: 255 },
    { key: "s_thresh", label: "饱和度", min: 0, max: 255 },
    { key: "tophat_kernel_size", label: "顶帽核尺寸", min: 1, max: 31, step: 2 },
    { key: "close_kernel_size", label: "闭运算核尺寸", min: 1, max: 31, step: 2 },
    { key: "dilate_kernel_size", label: "膨胀核尺寸", min: 1, max: 15, step: 2 },
    { key: "dilate_iter", label: "膨胀次数", min: 0, max: 5 },
    { key: "min_area", label: "最小区域面积", min: 1, max: 500 },
    { key: "max_area_ratio", label: "最大区域比例", min: 0.01, max: 1, step: 0.01 },
    { key: "min_fill_ratio", label: "最小填充比例", min: 0, max: 1, step: 0.01 },
    { key: "max_aspect_ratio", label: "最大长宽比", min: 1, max: 50 },
] as const;

export default function RemoveOptions({
    value,
    onChange,
    selecting,
    onSelectingChange,
}: Props) {
    return (
        <section className={styles.section}>
            <label className={styles.sectionTitle}>
                <input
                    type="checkbox"
                    checked={value !== null}
                    onChange={e => {
                        onSelectingChange(false);

                        onChange(
                            e.target.checked
                                ? structuredClone(DEFAULT_REMOVE)
                                : null
                        );
                    }}
                />
                水印去除
            </label>

            {value && (
                <>
                    <label>
                        <input
                            type="checkbox"
                            checked={value.auto_detect ?? false}
                            onChange={e =>
                                onChange({
                                    ...value,
                                    auto_detect: e.target.checked,
                                })
                            }
                        />
                        自动检测白色水印
                    </label>

                    <button
                        className={selecting ? styles.active : ""}
                        onClick={() =>
                            onSelectingChange(!selecting)
                        }
                    >
                        {selecting
                            ? "结束框选"
                            : "手动框选水印区域"}
                    </button>

                    <span>
                        已选择 {value.regions?.length ?? 0} 个区域
                    </span>

                    <button
                        onClick={() =>
                            onChange({ ...value, regions: [] })
                        }
                    >
                        清除框选区域
                    </button>

                    <RangeField
                        label="修复半径"
                        value={value.inpaint_radius ?? 3}
                        min={1}
                        max={20}
                        onChange={inpaint_radius =>
                            onChange({ ...value, inpaint_radius })
                        }
                    />

                    <RangeField
                        label="羽化程度"
                        value={value.feather_sigma ?? 3}
                        min={0}
                        max={20}
                        step={0.5}
                        onChange={feather_sigma =>
                            onChange({ ...value, feather_sigma })
                        }
                    />

                    {value.auto_detect && (
                        <details className={styles.details}>
                            <summary>高级检测参数</summary>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={value.refine ?? true}
                                    onChange={e =>
                                        onChange({
                                            ...value,
                                            refine: e.target.checked,
                                        })
                                    }
                                />
                                连通区域筛选
                            </label>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={value.tophat_thresh === null}
                                    onChange={e =>
                                        onChange({
                                            ...value,
                                            tophat_thresh:
                                                e.target.checked ? null : 20,
                                        })
                                    }
                                />
                                自动顶帽阈值
                            </label>

                            {value.tophat_thresh !== null && (
                                <RangeField
                                    label="顶帽阈值"
                                    value={value.tophat_thresh ?? 20}
                                    min={0}
                                    max={255}
                                    onChange={tophat_thresh =>
                                        onChange({
                                            ...value,
                                            tophat_thresh,
                                        })
                                    }
                                />
                            )}

                            {DETECT_FIELDS.map(field => (
                                <RangeField
                                    key={field.key}
                                    label={field.label}
                                    min={field.min}
                                    max={field.max}
                                    step={
                                        "step" in field
                                            ? field.step
                                            : 1
                                    }
                                    value={
                                        value[field.key] ??
                                        DEFAULT_REMOVE[field.key] ??
                                        field.min
                                    }
                                    onChange={v =>
                                        onChange({
                                            ...value,
                                            [field.key]: v,
                                        })
                                    }
                                />
                            ))}
                        </details>
                    )}
                </>
            )}
        </section>
    );
}