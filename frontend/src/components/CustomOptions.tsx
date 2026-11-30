//整合五个算法组件

import type { PipelineConfig } from "@/types/pipeline";

import NoiseOptions from "./NoiseOptions";
import CompressOptions from "./CompressOptions";
import RotateOptions from "./RotateOptions";
import WatermarkOptions from "./WatermarkOptions";
import RemoveOptions from "./RemoveOptions";

import styles from "./Options.module.css";

interface Props {
    config: PipelineConfig;
    onChange: (config: PipelineConfig) => void;
    onReset: () => void;
    selecting: boolean;
    onSelectingChange: (value: boolean) => void;
}

export default function CustomOptions({
    config,
    onChange,
    onReset,
    selecting,
    onSelectingChange,
}: Props) {
    return (
        <div className={styles.customPanel}>
            <button onClick={onReset}>
                恢复默认参数
            </button>

            <NoiseOptions
                value={config.noise_params}
                onChange={noise_params =>
                    onChange({ ...config, noise_params })
                }
            />

            <CompressOptions
                value={config.compress_params}
                onChange={compress_params =>
                    onChange({ ...config, compress_params })
                }
            />

            <RotateOptions
                value={config.rotate_params}
                onChange={rotate_params =>
                    onChange({ ...config, rotate_params })
                }
            />

            <WatermarkOptions
                value={config.watermark_params}
                onChange={watermark_params =>
                    onChange({ ...config, watermark_params })
                }
            />

            <RemoveOptions
                value={config.remove_params}
                onChange={remove_params =>
                    onChange({ ...config, remove_params })
                }
                selecting={selecting}
                onSelectingChange={onSelectingChange}
            />
        </div>
    );
}