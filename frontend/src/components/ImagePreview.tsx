// 图片预览组件
/*
1.上传
2.展示原图和结果
3.对比
4.手动框选去水印区域
5.显示已框选区域
*/

"use client";

import { useRef, useState } from "react";

import type {
    PreviewMode,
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
    onDownload: () => void;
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
    onDownload,
}: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);

    const [mode, setMode] =
        useState<PreviewMode>("result");

    const [compare, setCompare] = useState(50);
    const [dragging, setDragging] = useState(false);

    const [start, setStart] = useState<Point | null>(null);
    const [end, setEnd] = useState<Point | null>(null);

    const [imageSize, setImageSize] = useState({
        width: 0,
        height: 0,
    });

    const currentMode =
        selecting || !resultUrl ? "original" : mode;

    const currentUrl =
        currentMode === "original"
            ? originalUrl
            : resultUrl;

    // 将浏览器坐标转换为原图像素坐标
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

    function getRegion(a: Point, b: Point): WatermarkRegion {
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

    return (
        <section className={styles.preview}>
            <div className={styles.toolbar}>
                <h2>图片预览</h2>

                <div className={styles.tabs}>
                    {(
                        [
                            ["original", "原图"],
                            ["result", "结果"],
                            ["compare", "对比"],
                        ] as const
                    ).map(([value, label]) => (
                        <button
                            key={value}
                            disabled={
                                selecting ||
                                (value !== "original" && !resultUrl)
                            }
                            className={
                                currentMode === value
                                    ? styles.active
                                    : ""
                            }
                            onClick={() => setMode(value)}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div
                className={`${styles.stage} ${dragging ? styles.dragging : ""
                    }`}
                onDragOver={e => {
                    e.preventDefault();
                    if (!disabled) setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => {
                    e.preventDefault();
                    setDragging(false);

                    const file = e.dataTransfer.files[0];

                    if (file && !disabled) {
                        onSelectFile(file);
                    }
                }}
            >
                {!originalUrl ? (
                    <button
                        className={styles.placeholder}
                        disabled={disabled}
                        onClick={() => inputRef.current?.click()}
                    >
                        <span className={styles.plus}>+</span>
                        <span>点击选择图片</span>
                        <small>或拖拽、粘贴图片</small>
                    </button>
                ) : currentMode === "compare" ? (
                    <div className={styles.compare}>
                        <img
                            src={originalUrl}
                            alt="原始图片"
                            draggable={false}
                        />

                        <img
                            src={resultUrl!}
                            alt="包浆结果"
                            draggable={false}
                            className={styles.compareResult}
                            style={{
                                clipPath:
                                    `inset(0 ${100 - compare}% 0 0)`,
                            }}
                        />

                        <div
                            className={styles.compareLine}
                            style={{ left: `${compare}%` }}
                        />
                    </div>
                ) : (
                    <div
                        className={`${styles.imageFrame} ${selecting ? styles.selecting : ""
                            }`}
                        onPointerDown={e => {
                            if (!selecting || disabled || e.button !== 0) {
                                return;
                            }

                            const point = getPoint(e.clientX, e.clientY);

                            if (!point) return;

                            e.currentTarget.setPointerCapture(e.pointerId);

                            setStart(point);
                            setEnd(point);
                        }}
                        onPointerMove={e => {
                            if (!start || !selecting) return;

                            setEnd(getPoint(e.clientX, e.clientY));
                        }}
                        onPointerUp={e => {
                            if (!start || !selecting) return;

                            const point = getPoint(e.clientX, e.clientY);

                            if (point) {
                                const region = getRegion(start, point);

                                if (
                                    region[2] - region[0] > 2 &&
                                    region[3] - region[1] > 2
                                ) {
                                    onAddRegion(region);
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
                            src={currentUrl ?? originalUrl}
                            alt="图片预览"
                            draggable={false}
                            onLoad={e =>
                                setImageSize({
                                    width: e.currentTarget.naturalWidth,
                                    height: e.currentTarget.naturalHeight,
                                })
                            }
                        />

                        {currentMode === "original" &&
                            imageSize.width > 0 &&
                            imageSize.height > 0 &&
                            displayedRegions.map(
                                ([x1, y1, x2, y2], index) => (
                                    <div
                                        key={index}
                                        className={styles.region}
                                        style={{
                                            left: `${x1 / imageSize.width * 100}%`,
                                            top: `${y1 / imageSize.height * 100}%`,
                                            width: `${(x2 - x1) / imageSize.width * 100}%`,
                                            height: `${(y2 - y1) / imageSize.height * 100}%`,
                                        }}
                                    />
                                )
                            )}
                    </div>
                )}
            </div>

            {currentMode === "compare" && (
                <div className={styles.compareControl}>
                    <span>结果</span>

                    <input
                        type="range"
                        min={0}
                        max={100}
                        value={compare}
                        onChange={e =>
                            setCompare(Number(e.target.value))
                        }
                    />

                    <span>原图</span>
                </div>
            )}

            {selecting && (
                <p>请在原图上拖动鼠标，框选需要去除的水印。</p>
            )}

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
                    disabled={!resultUrl || disabled}
                    onClick={onDownload}
                >
                    保存图片
                </button>
            </div>
        </section>
    );
}