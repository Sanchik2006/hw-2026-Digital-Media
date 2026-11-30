import type {
    WatermarkParams,
    WatermarkPosition,
} from "@/types/pipeline";

import { DEFAULT_WATERMARK } from "@/lib/config";
import RangeField from "./RangeField";
import styles from "./Options.module.css";

interface Props {
    value: WatermarkParams[] | null;
    onChange: (value: WatermarkParams[] | null) => void;
}

export default function WatermarkOptions({
    value,
    onChange,
}: Props) {
    const items = value ?? [];

    // 更新指定水印
    function updateWatermark(
        index: number,
        patch: Partial<WatermarkParams>
    ) {
        onChange(
            items.map((item, i) =>
                i === index
                    ? { ...item, ...patch }
                    : item
            )
        );
    }

    // 新增水印
    function addWatermark() {
        if (items.length >= 10) return;

        onChange([
            ...items,
            { ...DEFAULT_WATERMARK },
        ]);
    }

    // 删除水印
    function removeWatermark(index: number) {
        const next = items.filter((_, i) => i !== index);

        onChange(next.length > 0 ? next : null);
    }

    return (
        <section className={styles.section}>
            <label className={styles.sectionTitle}>
                <input
                    type="checkbox"
                    checked={value !== null}
                    onChange={e =>
                        onChange(
                            e.target.checked
                                ? [{ ...DEFAULT_WATERMARK }]
                                : null
                        )
                    }
                />
                水印叠加
            </label>

            {value && (
                <>
                    {items.map((item, index) => (
                        <div
                            className={styles.watermarkCard}
                            key={index}
                        >
                            <div className={styles.rangeHeader}>
                                <h3>水印 {index + 1}</h3>

                                <button
                                    onClick={() =>
                                        removeWatermark(index)
                                    }
                                >
                                    删除
                                </button>
                            </div>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={item.text === null}
                                    onChange={e =>
                                        updateWatermark(index, {
                                            text: e.target.checked
                                                ? null
                                                : "包浆老图",
                                        })
                                    }
                                />
                                随机水印文字
                            </label>

                            {item.text !== null && (
                                <input
                                    type="text"
                                    placeholder="输入水印文字"
                                    value={item.text ?? ""}
                                    onChange={e =>
                                        updateWatermark(index, {
                                            text: e.target.value,
                                        })
                                    }
                                />
                            )}

                            <RangeField
                                label="不透明度"
                                value={item.opacity ?? 0.3}
                                min={0}
                                max={1}
                                step={0.01}
                                onChange={opacity =>
                                    updateWatermark(index, { opacity })
                                }
                            />

                            <RangeField
                                label="字号"
                                value={item.font_size ?? 50}
                                min={10}
                                max={200}
                                unit="px"
                                onChange={font_size =>
                                    updateWatermark(index, { font_size })
                                }
                            />

                            <RangeField
                                label="水印角度"
                                value={item.angle ?? 15}
                                min={-180}
                                max={180}
                                unit="°"
                                onChange={angle =>
                                    updateWatermark(index, { angle })
                                }
                            />

                            <label className={styles.rangeField}>
                                水印位置

                                <select
                                    value={item.position ?? "center"}
                                    onChange={e =>
                                        updateWatermark(index, {
                                            position:
                                                e.target.value as WatermarkPosition,
                                        })
                                    }
                                >
                                    <option value="left-top">左上</option>
                                    <option value="right-top">右上</option>
                                    <option value="left-bottom">左下</option>
                                    <option value="right-bottom">右下</option>
                                    <option value="center">居中</option>
                                </select>
                            </label>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={item.is_tiled ?? false}
                                    onChange={e =>
                                        updateWatermark(index, {
                                            is_tiled: e.target.checked,
                                        })
                                    }
                                />
                                平铺水印
                            </label>
                        </div>
                    ))}

                    <button
                        disabled={items.length >= 10}
                        onClick={addWatermark}
                    >
                        + 添加水印
                    </button>
                </>
            )}
        </section>
    );
}