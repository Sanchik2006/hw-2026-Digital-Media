# 定义各算法的参数模型(使用pydantic),
# 外部api请求时进行类型校验(检查前端数据合法性),避免传入不合法数据
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict

# 公共参数模型
class ParamsModel(BaseModel):
    model_config = ConfigDict(extra="forbid")

# 图像压缩参数(限制年份>=1,<=50(==0时直接设None跳过图像压缩))
class CompressParams(ParamsModel):
    age: int = Field(ge=1, le=50)

# 噪点与色偏参数(>=0<=1且绿调参数默认值0.5)
class NoiseParams(ParamsModel):
    package_level: float = Field(ge=0, le=1)
    green_level: float = Field(default=0.5, ge=0, le=1)

# 旋转与翻转参数
class RotateParams(ParamsModel):
    angle: float = Field(default=0, ge=0, le=360)
    clockwise: bool = True
    flip_horizontal: bool = False
    flip_vertical: bool = False
    expand: bool = True

# 水印叠加参数(暂设单层水印字数<=100,字号<=500px)
class WatermarkParams(ParamsModel):
    text: str | None = Field(default=None, max_length=100)

    position: Literal[
        "left-top",
        "right-top",
        "left-bottom",
        "right-bottom",
        "center",
    ] = "center"

    opacity: float = Field(default=0.3, ge=0, le=1)
    angle: float = Field(default=15, ge=-360, le=360)
    font_size: int = Field(default=50, ge=1, le=500)
    is_tiled: bool = False

# 水印去除参数
class RemoveParams(ParamsModel):
    # 基础
    regions: list[tuple[int, int, int, int]] | None = None
    auto_detect: bool = True
    method: Literal["inpaint"] = "inpaint"

    inpaint_radius: float = Field(default=3, gt=0, le=20)
    feather_sigma: float = Field(default=3, ge=0, le=20)

    # 自动检测
    v_thresh: int = Field(default=200, ge=0, le=255)
    s_thresh: int = Field(default=40, ge=0, le=255)

    tophat_kernel_size: int = Field(default=9, ge=1, le=51)
    tophat_thresh: float | None = Field(
        default=20, ge=0, le=255
    )

    close_kernel_size: int = Field(default=5, ge=1, le=51)
    dilate_kernel_size: int = Field(default=3, ge=1, le=51)
    dilate_iter: int = Field(default=2, ge=0, le=10)

    # 区域筛选
    refine: bool = True
    min_area: int = Field(default=30, ge=1)
    max_area_ratio: float = Field(default=0.25, gt=0, le=1)
    min_fill_ratio: float = Field(default=0.10, ge=0, le=1)
    max_aspect_ratio: float = Field(default=20, ge=1)


# 完整请求配置
class PipelineRequest(ParamsModel):
    remove_params: RemoveParams | None = None
    rotate_params: RotateParams | None = None
    noise_params: NoiseParams | None = None

    watermark_params: list[WatermarkParams] | None = Field(
        default=None,
        max_length=10,
    )

    compress_params: CompressParams | None = None