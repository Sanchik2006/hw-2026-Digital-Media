import cv2
import numpy as np
import os
import logging

from fastapi import (
    FastAPI,
    HTTPException,
    UploadFile, #用户上传的文件
    File, #声明文件上传参数
    Form #接收表单字段
)

from fastapi.responses import Response #定义HTTP相应
from fastapi.middleware.cors import (
    CORSMiddleware,
)
from pydantic import ValidationError #捕获Pydantic校验异常

from Integrate import (
    apply_pipeline,
    get_preset,
    get_year_preset,
)

from .schemas import PipelineRequest

# 创建FastAPI实例
app = FastAPI(
    title="包浆图片生成器 API",
    description="提供图像处理及包浆配方相关接口",
    version="1.0.0",
)

#日志
logger =logging.getLogger(__name__)
# 允许访问后端的前端地址
allowed_origins=os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000"
)

#跨域配置(os.getenv读环境变量)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in allowed_origins.split(",")
        if origin.strip()
    ],
    allow_credentials=False,
    allow_methods=["GET","POST"],
    allow_headers=["*"],
)

# 健康检查接口(当接收到/api/health路径的GET请求时调用函数,并返回json数据)
@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "message": "包浆图片生成器后端运行正常",
    }

# fastAPI获取所有固定预设配方
@app.get("/api/presets")
def list_presets():
    names = [
        "original",
        "light",
        "medium",
        "heavy",
        "ancient",
    ]

    return {
        name: get_preset(name)
        for name in names
    }

# 获取指定年份的包浆配方(api访问/api/presets/year/(年份)访问将对应年份参数传入year_preset())
@app.get("/api/presets/year/{age}")
def year_preset(age: int):
    try:
        return get_year_preset(age)

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e),
        ) from e

#上传File大小限制10MB
MAX_FILE_SIZE=10*1024*1024
#上传File图像像素数量限制:400万
MAX_IMAGE_PIXELS=4_000_000

#图像处理接口
@app.post("/api/process")
def process_image(
    file:UploadFile=File(...),
    config:str=Form(...),
):
    #解析+校验配方
    try:
        params=PipelineRequest.model_validate_json(config)
    except ValidationError as e: # api层将py异常转换为http错误响应
        raise HTTPException(
            status_code=422,
            detail=e.errors(
                include_context=False,
                include_input=False,
                include_url=False,
            ),
        ) from e

    #读图
    image_bytes=file.file.read(MAX_FILE_SIZE+1)
    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="上传图片不能为空...",
        )
    if len(image_bytes)>MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="图片大小不能超过10MB..."
        )

    #解码图片
    image_array=np.frombuffer(
        image_bytes,
        dtype=np.uint8,
    )
    try:
        img=cv2.imdecode(
            image_array, #bytes和dtype
            cv2.IMREAD_COLOR,
        )
    except cv2.error as e:
        raise HTTPException(
            status_code=400,
            detail="图片解码失败",
        )from e
    if img is None:
        raise HTTPException(
            status_code=400,
            details="无法识别上传的图片",
        )

    #查分辨率
    height,width=img.shape[:2]
    if height*width>MAX_IMAGE_PIXELS:
        raise HTTPException(
            status_code=413,
            detail="图片像素不能超过400万",
        )

    #执行处理图像pipeline
    try:
        result=apply_pipeline(
            img,
            **params.model_dump(exclude_unset=True), #只传用户明确定义的参数,其他采用原料定义的默认值
        )
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e),
        )from e
    except Exception as e:
        logger.exception("图像处理失败")
        raise HTTPException(
            status_code=500,
            detail="图像处理失败，请检查配置或稍后重试",
        ) from e

    #编码处理结果和返回
    try:
        success,encoded=cv2.imencode(".png",result)
        if not success:
            raise RuntimeError("图片编码失败")
    except Exception as e:
        logger.exception("图片编码失败")
    
        raise HTTPException(
            status_code=500,
            detai="处理结果编码失败",
        )
    return Response(
        content=encoded.tobytes(),
        media_type="image/png",
    )