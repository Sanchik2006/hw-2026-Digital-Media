//定义各算法默认参数
import type {
    PipelineConfig,
    PresetName,
    NoiseParams,
    RotateParams,
    WatermarkParams,
    RemoveParams,
} from "@/types/pipeline";

// 固定预设名称
export const PRESET_LABELS: Record<PresetName, string> = {
    original: "原始图片",
    light: "轻度包浆",
    medium: "中度包浆",
    heavy: "重度包浆",
    ancient: "远古包浆",
};

// 空参数配置
export const EMPTY_CONFIG: PipelineConfig = {
    remove_params: null,
    rotate_params: null,
    noise_params: null,
    watermark_params: null,
    compress_params: null,
};

// 噪点与色偏
export const DEFAULT_NOISE: NoiseParams = {
    package_level: 0,
    green_level: 0,
};

// 旋转
export const DEFAULT_ROTATE: RotateParams = {
    angle: 0,
    clockwise: true,
    flip_horizontal: false,
    flip_vertical: false,
    expand: true,
};

// 水印
export const DEFAULT_WATERMARK: WatermarkParams = {
    text: "包浆老图",
    position: "right-bottom",
    opacity: 0.3,
    angle: 15,
    font_size: 50,
    is_tiled: false,
};

// 去水印
export const DEFAULT_REMOVE: RemoveParams = {
    regions: [],
    auto_detect: false,
    method: "inpaint",
    inpaint_radius: 3,
    feather_sigma: 3,
    v_thresh: 200,
    s_thresh: 40,
    tophat_kernel_size: 9,
    tophat_thresh: 20,
    close_kernel_size: 5,
    dilate_kernel_size: 3,
    dilate_iter: 2,
    refine: true,
    min_area: 30,
    max_area_ratio: 0.25,
    min_fill_ratio: 0.1,
    max_aspect_ratio: 20,
};

// 深拷贝配置(反正基础配方被修改)
export function cloneConfig(
    config: PipelineConfig
): PipelineConfig {
    return structuredClone(config);
}