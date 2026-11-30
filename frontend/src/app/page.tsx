"use client";

import { useEffect, useState } from "react";

import {
  getPresets,
  getYearPreset,
  processImage,
} from "@/lib/api";

import type {
  PipelineConfig,
  PresetCollection,
  PresetName,
  EditorMode,
} from "@/types/pipeline";

import styles from "./page.module.css";

// 固定预设名称
const PRESET_LABELS: Record<PresetName, string> = {
  original: "原始图片",
  light: "轻度包浆",
  medium: "中度包浆",
  heavy: "重度包浆",
  ancient: "远古包浆",
};

// 默认空配置
const EMPTY_CONFIG: PipelineConfig = {
  remove_params: null,
  rotate_params: null,
  noise_params: null,
  watermark_params: null,
  compress_params: null,
};

export default function Home() {
  // 图片状态
  const [file, setFile] = useState<File | null>(null);

  const [originalUrl, setOriginalUrl] =
    useState<string | null>(null);

  const [resultBlob, setResultBlob] =
    useState<Blob | null>(null);

  const [resultUrl, setResultUrl] =
    useState<string | null>(null);

  // 配方状态
  const [mode, setMode] =
    useState<EditorMode>("preset");

  const [presets, setPresets] =
    useState<PresetCollection | null>(null);

  const [presetName, setPresetName] =
    useState<PresetName>("medium");

  const [age, setAge] = useState(15);

  const [customConfig, setCustomConfig] =
    useState<PipelineConfig>({
      ...EMPTY_CONFIG,
    });

  // 请求状态
  const [processing, setProcessing] = useState(false);

  const [error, setError] = useState("");

  // 获取固定预设
  useEffect(() => {
    getPresets()
      .then(setPresets)
      .catch(err => setError(err.message));
  }, []);

  // 创建及释放原图URL
  useEffect(() => {
    if (!file) {
      setOriginalUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);

    setOriginalUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  // 创建及释放结果URL
  useEffect(() => {
    if (!resultBlob) {
      setResultUrl(null);
      return;
    }

    const url = URL.createObjectURL(resultBlob);

    setResultUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [resultBlob]);

  // 选择图片
  function handleSelectFile(selected: File | undefined) {
    if (!selected || processing) return;

    if (!selected.type.startsWith("image/")) {
      setError("请选择图片文件");
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      setError("图片不能超过10MB");
      return;
    }

    setFile(selected);
    setResultBlob(null);
    setError("");
  }

  // 获取当前模式对应的配方
  async function getCurrentConfig(): Promise<PipelineConfig> {
    switch (mode) {
      case "preset":
        if (!presets) {
          throw new Error("预设配方尚未加载");
        }

        return presets[presetName];

      case "year":
        return await getYearPreset(age);

      case "custom":
        return customConfig;
    }
  }

  // 生成图片
  async function handleGenerate() {
    if (!file || processing) return;

    setProcessing(true);
    setError("");

    try {
      const config = await getCurrentConfig();

      const blob = await processImage(
        file,
        config
      );

      setResultBlob(blob);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "图片处理失败"
      );
    } finally {
      setProcessing(false);
    }
  }

  // 下载图片
  function handleDownload() {
    if (!resultUrl || !file) return;

    const a = document.createElement("a");

    a.href = resultUrl;

    a.download =
      `${file.name.replace(/\.[^.]+$/, "")}_patina.png`;

    a.click();
  }

  // 重置自定义参数
  function handleReset() {
    setCustomConfig({ ...EMPTY_CONFIG });
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>包浆图片生成器</h1>
        <p>让你的图片拥有互联网流传的痕迹</p>
      </header>

      <div className={styles.workspace}>
        {/* 左侧操作面板 */}
        <aside className={styles.sidebar}>
          <fieldset
            disabled={processing}
            className={styles.controls}
          >
            <section className={styles.section}>
              <h2>上传图片</h2>

              <label className={styles.upload}>
                {file
                  ? file.name
                  : "点击选择图片"}

                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={e => {
                    handleSelectFile(
                      e.target.files?.[0]
                    );
                    e.target.value = "";
                  }}
                />
              </label>
            </section>

            <section className={styles.section}>
              <h2>包浆模式</h2>

              <div className={styles.tabs}>
                {(
                  [
                    ["preset", "固定预设"],
                    ["year", "流传年份"],
                    ["custom", "自定义"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    className={
                      mode === value
                        ? styles.active
                        : ""
                    }
                    onClick={() => setMode(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </section>

            {/* 固定预设 */}
            {mode === "preset" && (
              <section className={styles.section}>
                {(
                  Object.keys(PRESET_LABELS) as PresetName[]
                ).map(name => (
                  <button
                    key={name}
                    className={
                      presetName === name
                        ? styles.active
                        : ""
                    }
                    onClick={() =>
                      setPresetName(name)
                    }
                  >
                    {PRESET_LABELS[name]}
                  </button>
                ))}
              </section>
            )}

            {/* 年份模式 */}
            {mode === "year" && (
              <section className={styles.section}>
                <h2>流传年份：{age} 年</h2>

                <input
                  type="range"
                  min={0}
                  max={50}
                  value={age}
                  onChange={e =>
                    setAge(Number(e.target.value))
                  }
                />
              </section>
            )}

            {/* 自定义模式 */}
            {mode === "custom" && (
              <section className={styles.section}>
                <h2>自定义参数</h2>

                <label>
                  噪点与模糊：
                  {customConfig.noise_params
                    ?.package_level ?? 0}

                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={
                      customConfig.noise_params
                        ?.package_level ?? 0
                    }
                    onChange={e =>
                      setCustomConfig(prev => ({
                        ...prev,
                        noise_params: {
                          green_level: 0,
                          ...prev.noise_params,
                          package_level:
                            Number(e.target.value),
                        },
                      }))
                    }
                  />
                </label>

                <label>
                  绿色偏移：
                  {customConfig.noise_params
                    ?.green_level ?? 0}

                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={
                      customConfig.noise_params
                        ?.green_level ?? 0
                    }
                    onChange={e =>
                      setCustomConfig(prev => ({
                        ...prev,
                        noise_params: {
                          package_level: 0,
                          ...prev.noise_params,
                          green_level:
                            Number(e.target.value),
                        },
                      }))
                    }
                  />
                </label>

                <label>
                  压缩程度：
                  {customConfig.compress_params
                    ?.age ?? 0}

                  <input
                    type="range"
                    min={0}
                    max={50}
                    value={
                      customConfig.compress_params
                        ?.age ?? 0
                    }
                    onChange={e => {
                      const value =
                        Number(e.target.value);

                      setCustomConfig(prev => ({
                        ...prev,
                        compress_params:
                          value === 0
                            ? null
                            : { age: value },
                      }));
                    }}
                  />
                </label>

                <button onClick={handleReset}>
                  重置参数
                </button>
              </section>
            )}
          </fieldset>

          <button
            className={styles.generate}
            disabled={
              !file ||
              processing ||
              (mode === "preset" && !presets)
            }
            onClick={handleGenerate}
          >
            {processing
              ? "正在处理..."
              : "生成包浆图片"}
          </button>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </aside>

        {/* 右侧预览区域 */}
        <section className={styles.previewArea}>
          <div className={styles.previewGrid}>
            <div className={styles.previewCard}>
              <h2>原始图片</h2>

              <div className={styles.imageBox}>
                {originalUrl ? (
                  <img
                    src={originalUrl}
                    alt="原始图片"
                  />
                ) : (
                  <span>请先上传图片</span>
                )}
              </div>
            </div>

            <div className={styles.previewCard}>
              <h2>处理结果</h2>

              <div className={styles.imageBox}>
                {resultUrl ? (
                  <img
                    src={resultUrl}
                    alt="包浆图片"
                  />
                ) : (
                  <span>等待生成</span>
                )}
              </div>
            </div>
          </div>

          <button
            disabled={!resultUrl || processing}
            onClick={handleDownload}
          >
            下载包浆图片
          </button>
        </section>
      </div>
    </main>
  );
}