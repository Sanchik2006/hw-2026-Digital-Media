//图片预览组件
"use client";

import { useRef, useState } from "react";

import type {
    WatermarkRegion,
} from "@/types/pipeline";

import styles from "./ImagePreview.module.css";

interface Props {
    originalUrl: string | null;
    resultUrl: string | null;
    disabled: boolean;
    selecting: boolean;
    regions: WatermarkRegion[];
    onSelectFile: (file: File) => void;
    onAddRegion: (region: WatermarkRegion) => void;
    onGenerate: () => void;
    onDownload: () => void;
    canGenerate: boolean;
    processing: boolean;
}

type Point = {
    x: number;
    y: number;
};

export default function ImagePreview({
    originalUrl,
    resultUrl,
    disabled,
    selecting,
    regions,
    onSelectFile,
    onAddRegion,
    onGenerate,
    onDownload,
    canGenerate,
    processing,
}: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);

    const [start, setStart] = useState<Point | null>(null);
    const [end, setEnd] = useState<Point | null>(null);

    const [imageSize, setImageSize] = useState({
        width: 0,
        height: 0,
    });

    // 预览图片的最大边长
    const MAX_PREVIEW_SIZE = 500;

    // 根据原图比例计算显示尺寸
    const scale =
        imageSize.width > 0 && imageSize.height > 0
            ? MAX_PREVIEW_SIZE / Math.max(
                imageSize.width,
                imageSize.height
            )
            : 1;

    const previewWidth = imageSize.width
        ? imageSize.width * scale
        : MAX_PREVIEW_SIZE;

    const previewHeight = imageSize.height
        ? imageSize.height * scale
        : MAX_PREVIEW_SIZE;

    // 两张图片共用的显示尺寸
    const previewStyle = {
        width: previewWidth,
        height: previewHeight,
    };

    // 是否正在展示默认图片
    const isDefault = originalUrl === null;

    const source =
        originalUrl ?? "/images/default-original.png";

    const result =
        isDefault
            ? "/images/default-patina.png"
            : resultUrl;

    // 获取原图像素坐标
    function getPoint(
        clientX: number,
        clientY: number
    ): Point | null {
        const image = imageRef.current;

        if (!image || !image.naturalWidth) return null;

        const rect = image.getBoundingClientRect();

        return {
            x: Math.round(
                Math.max(
                    0,
                    Math.min(
                        1,
                        (clientX - rect.left) / rect.width
                    )
                ) * image.naturalWidth
            ),
            y: Math.round(
                Math.max(
                    0,
                    Math.min(
                        1,
                        (clientY - rect.top) / rect.height
                    )
                ) * image.naturalHeight
            ),
        };
    }

    function getRegion(
        a: Point,
        b: Point
    ): WatermarkRegion {
        return [
            Math.min(a.x, b.x),
            Math.min(a.y, b.y),
            Math.max(a.x, b.x),
            Math.max(a.y, b.y),
        ];
    }

    const displayedRegions =
        start && end
            ? [...regions, getRegion(start, end)]
            : regions;

    console.log("已选区域：", regions);
    console.log("显示区域：", displayedRegions);

    return (
        <section>
            {/* 原图和结果直接并排展示 */}
            <div
                className={styles.images}
                style={{
                    display: "flex",
                    flexDirection: "row",
                    flexWrap: "nowrap",
                    alignItems: "flex-start",
                    overflowX: "auto",
                }}
            >
                <div
                    className={`${styles.imageFrame} ${selecting ? styles.selecting : ""
                        }`}
                    style={{
                        ...previewStyle,
                        position: "relative",
                        flexShrink: 0,
                        lineHeight: 0,
                        padding: 0,
                        border: 0,
                        userSelect: "none",
                        touchAction: selecting ? "none" : "auto",
                        cursor: selecting ? "crosshair" : "default",
                    }}
                    onPointerDown={e => {
                        if (
                            !selecting ||
                            disabled ||
                            isDefault ||
                            e.button !== 0
                        ) return;

                        const point = getPoint(
                            e.clientX,
                            e.clientY
                        );

                        if (!point) return;

                        e.currentTarget.setPointerCapture(
                            e.pointerId
                        );

                        setStart(point);
                        setEnd(point);
                    }}
                    onPointerMove={e => {
                        if (!start || !selecting) return;

                        setEnd(
                            getPoint(e.clientX, e.clientY)
                        );
                    }}
                    onPointerUp={e => {
                        if (start && selecting) {
                            const point = getPoint(
                                e.clientX,
                                e.clientY
                            );

                            if (point) {
                                const region =
                                    getRegion(start, point);

                                if (
                                    region[2] - region[0] > 2 &&
                                    region[3] - region[1] > 2
                                ) {
                                    onAddRegion(region);
                                }
                            }
                        }

                        setStart(null);
                        setEnd(null);
                    }}
                    onPointerCancel={() => {
                        setStart(null);
                        setEnd(null);
                    }}
                >
                    <img
                        ref={imageRef}
                        src={source}
                        alt="原始图片"
                        draggable={false}
                        style={previewStyle}
                        onLoad={e =>
                            setImageSize({
                                width: e.currentTarget.naturalWidth,
                                height: e.currentTarget.naturalHeight,
                            })
                        }
                    />

                    {!isDefault &&
                        imageSize.width > 0 &&
                        imageSize.height > 0 &&
                        displayedRegions.map(
                            ([x1, y1, x2, y2], index) => (
                                <div
                                    key={index}
                                    className={`${styles.region} ${index >= regions.length
                                        ? styles.regionDraft
                                        : ""
                                        }`}
                                    style={{
                                        left: `${x1 / imageSize.width * 100}%`,
                                        top: `${y1 / imageSize.height * 100}%`,
                                        width: `${(x2 - x1) / imageSize.width * 100}%`,
                                        height: `${(y2 - y1) / imageSize.height * 100}%`,
                                        position: "absolute",
                                        border: "2px solid red",
                                        zIndex: 10,
                                        pointerEvents: "none",
                                    }}
                                >
                                    <span
                                        className={styles.regionLabel}
                                        style={{
                                            position: "absolute",
                                            top: 0,
                                            left: 0,
                                            color: "red",
                                            background: "transparent",
                                            fontSize: "20px",
                                            lineHeight: 1.2,
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {index >= regions.length
                                            ? "正在框选"
                                            : `区域 ${index + 1}`}
                                    </span>
                                </div>
                            )
                        )}
                </div>

                {result ? (
                    <img
                        className={styles.result}
                        src={result}
                        alt="包浆图片"
                        draggable={false}
                        style={previewStyle}
                    />
                ) : (
                    <span
                        className={styles.placeholder}
                        style={previewStyle}
                    >
                        {processing
                            ? "正在处理..."
                            : "等待生成图片"}
                    </span>
                )}
            </div>

            {/* 图片操作按钮 */}
            <div className={styles.actions}>
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={e => {
                        const file = e.target.files?.[0];

                        if (file) onSelectFile(file);

                        e.target.value = "";
                    }}
                />

                <button
                    disabled={disabled}
                    onClick={() => inputRef.current?.click()}
                >
                    选择图片
                </button>

                <button
                    disabled={!canGenerate || processing}
                    onClick={onGenerate}
                >
                    {processing ? "正在处理..." : "生成图片"}
                </button>

                <button
                    disabled={!resultUrl || disabled}
                    onClick={onDownload}
                >
                    保存图片
                </button>
            </div>

            {
                selecting && (
                    <p>请在左侧原图上框选水印区域</p>
                )
            }
        </section >
    );
}