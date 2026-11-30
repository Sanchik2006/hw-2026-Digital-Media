"use client";

import { useEffect, useState } from "react";

import {
  getPresets,
  getYearPreset,
  processImage,
} from "@/lib/api";

import {
  cloneConfig,
  EMPTY_CONFIG,
  DEFAULT_REMOVE,
} from "@/lib/config";

import type {
  PipelineConfig,
  PresetCollection,
  PresetName,
  EditorMode,
  WatermarkRegion,
} from "@/types/pipeline";

import ImagePreview from "@/components/ImagePreview";
import BasicOptions from "@/components/BasicOptions";
import CustomOptions from "@/components/CustomOptions";

import styles from "./page.module.css";

// 自动管理图片ObjectURL
function useObjectUrl(blob: Blob | null) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setUrl(null);
      return;
    }

    const nextUrl = URL.createObjectURL(blob);

    setUrl(nextUrl);

    return () => URL.revokeObjectURL(nextUrl);
  }, [blob]);

  return url;
}

export default function Home() {
  // 图片状态
  const [file, setFile] = useState<File | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  const originalUrl = useObjectUrl(file);
  const resultUrl = useObjectUrl(resultBlob);

  // 基础配方状态
  const [mode, setMode] = useState<EditorMode>("year");
  const [age, setAge] = useState(15);
  const [presetName, setPresetName] =
    useState<PresetName>("medium");

  const [presets, setPresets] =
    useState<PresetCollection | null>(null);

  const [baseConfig, setBaseConfig] =
    useState<PipelineConfig | null>(null);

  // 自定义配方状态
  const [isCustom, setIsCustom] = useState(false);

  const [customConfig, setCustomConfig] =
    useState<PipelineConfig>(
      cloneConfig(EMPTY_CONFIG)
    );

  // 手动去水印框选状态
  const [selecting, setSelecting] = useState(false);

  // 请求状态
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  // 获取固定预设
  useEffect(() => {
    let cancelled = false;

    getPresets()
      .then(data => {
        if (!cancelled) setPresets(data);
      })
      .catch(err => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // 根据基础选项更新配方
  useEffect(() => {
    let cancelled = false;

    setLoadingConfig(true);
    setBaseConfig(null);

    async function loadConfig() {
      try {
        let config: PipelineConfig;

        if (mode === "year") {
          config = await getYearPreset(age);
        } else {
          if (!presets) return;

          config = presets[presetName];
        }

        if (cancelled) return;

        setBaseConfig(cloneConfig(config));
        setCustomConfig(cloneConfig(config));
        setSelecting(false);
        setError("");
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "配方加载失败"
          );
        }
      } finally {
        if (!cancelled) setLoadingConfig(false);
      }
    }

    // 防止快速拖动年份滑块时频繁请求
    const timer = setTimeout(loadConfig, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mode, age, presetName, presets]);

  // 选择图片
  function handleSelectFile(selected: File) {
    if (processing) return;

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
    setSelecting(false);
    setError("");

    // 原来的框选区域不适用于新图片
    setCustomConfig(prev => ({
      ...prev,
      remove_params: prev.remove_params
        ? {
          ...prev.remove_params,
          regions: [],
        }
        : null,
    }));
  }

  // 监听粘贴图片
  useEffect(() => {
    function handlePaste(e: ClipboardEvent) {
      if (processing) return;

      const target = e.target;

      // 编辑文字时不拦截粘贴
      if (
        target instanceof HTMLElement &&
        (
          target.matches("input, textarea") ||
          target.isContentEditable
        )
      ) {
        return;
      }

      const item = Array.from(
        e.clipboardData?.items ?? []
      ).find(item => item.type.startsWith("image/"));

      const pastedFile = item?.getAsFile();

      if (pastedFile) {
        e.preventDefault();
        handleSelectFile(pastedFile);
      }
    }

    window.addEventListener("paste", handlePaste);

    return () =>
      window.removeEventListener("paste", handlePaste);
  }, [processing]);

  // 开启或关闭自定义
  function handleCustomChange(enabled: boolean) {
    if (enabled && !baseConfig) return;

    if (enabled && baseConfig) {
      setCustomConfig(cloneConfig(baseConfig));
    }

    setIsCustom(enabled);
    setSelecting(false);
  }

  // 恢复当前基础配方
  function handleReset() {
    if (!baseConfig) return;

    setCustomConfig(cloneConfig(baseConfig));
    setSelecting(false);
  }

  // 添加手动去水印区域
  function handleAddRegion(region: WatermarkRegion) {
    setCustomConfig(prev => ({
      ...prev,
      remove_params: {
        ...DEFAULT_REMOVE,
        ...prev.remove_params,
        regions: [
          ...(prev.remove_params?.regions ?? []),
          region,
        ],
      },
    }));
  }

  // 生成图片
  async function handleGenerate() {
    if (
      !file ||
      !baseConfig ||
      processing ||
      loadingConfig
    ) {
      return;
    }

    setProcessing(true);
    setSelecting(false);
    setError("");

    try {
      const config = cloneConfig(
        isCustom ? customConfig : baseConfig
      );

      const blob = await processImage(file, config);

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

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>包浆图片生成器</h1>
      </header>

      <div className={styles.workspace}>
        {/* 左侧图片工作区 */}
        <div className={styles.previewArea}>
          <ImagePreview
            originalUrl={originalUrl}
            resultUrl={resultUrl}
            disabled={processing}
            selecting={isCustom && selecting}
            regions={
              isCustom
                ? customConfig.remove_params?.regions ?? []
                : []
            }
            onSelectFile={handleSelectFile}
            onAddRegion={handleAddRegion}
            onDownload={handleDownload}
          />

          {file && (
            <div className={styles.fileInfo}>
              <span>{file.name}</span>

              <span>
                {(file.size / 1024).toFixed(1)} KB
              </span>
            </div>
          )}
        </div>

        {/* 右侧参数工作区 */}
        <aside className={styles.sidebar}>
          <h2 className={styles.sidebarTitle}>
            参数
          </h2>

          <fieldset
            disabled={processing}
            className={styles.controls}
          >
            <BasicOptions
              mode={mode}
              age={age}
              presetName={presetName}
              isCustom={isCustom}
              onModeChange={setMode}
              onAgeChange={setAge}
              onPresetChange={setPresetName}
              onCustomChange={handleCustomChange}
            />

            {isCustom && baseConfig && !loadingConfig && (
              <CustomOptions
                config={customConfig}
                onChange={setCustomConfig}
                onReset={handleReset}
                selecting={selecting}
                onSelectingChange={value =>
                  setSelecting(value && !!file)
                }
              />
            )}
          </fieldset>

          <div className={styles.generateArea}>
            <button
              className={styles.generate}
              disabled={
                !file ||
                !baseConfig ||
                processing ||
                loadingConfig
              }
              onClick={handleGenerate}
            >
              {processing
                ? "正在处理..."
                : loadingConfig
                  ? "正在加载配方..."
                  : "生成包浆图片"}
            </button>

            {error && (
              <p
                className={styles.error}
                role="alert"
              >
                {error}
              </p>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}