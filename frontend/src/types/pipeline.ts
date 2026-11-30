//将schemas.py转typescript类型
// 图像压缩
export interface CompressParams {
    age: number;
}

//噪点与色偏
export interface NoiseParams {
    package_level: number;
    green_level?: number;
}

//旋转翻转
export interface RotateParams {
    angle?: number;
    clockwise?: boolean;
    flip_horizontal?: boolean;
    flip_vertical?: boolean;
    expand?: boolean;
}

//水印位置
export type WatermarkPosition =
    | "left-top"
    | "right-top"
    | "left-bottom"
    | "right-bottom"
    | "center";

//水印叠加
export interface WatermarkParams {
    text?: string | null;
    position?: WatermarkPosition;
    opacity?: number;
    angle?: number;
    font_size?: number;
    is_tiled?: boolean;
}

//去水印区域
export type WatermarkRegion = [
    number,
    number,
    number,
    number
];

//水印去除
export interface RemoveParams {
    regions?: WatermarkRegion[] | null;
    auto_detect?: boolean;
    method?: "inpaint";
    inpaint_radius?: number;
    feather_sigma?: number;

    v_thresh?: number;
    s_thresh?: number;
    tophat_kernel_size?: number;
    tophat_thresh?: number | null;
    close_kernel_size?: number;
    dilate_kernel_size?: number;
    dilate_iter?: number;

    refine?: boolean;
    min_area?: number;
    max_area_ratio?: number;
    min_fill_ratio?: number;
    max_aspect_ratio?: number;
}

//完整pipeline
export interface PipelineConfig {
    remove_params: RemoveParams | null;
    rotate_params: RotateParams | null;
    noise_params: NoiseParams | null;
    watermark_params: WatermarkParams[] | null;
    compress_params: CompressParams | null;
}

//固定配方名称
export type PresetName =
    | "original"
    | "light"
    | "medium"
    | "heavy"
    | "ancient";

//固定配方集合
export type PresetCollection = Record<
    PresetName,
    PipelineConfig
>;

//编辑模式
export type EditorMode =
    | "preset"
    | "year"

//图片预览模式
export type PreviewMode =
    | "original"
    | "result"
    | "compare";