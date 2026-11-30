//封装api请求函数
import type {
    PipelineConfig,
    PresetCollection,
} from "@/types/pipeline";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8000";

// 统一处理HTTP错误
async function checkResponse(response: Response) {
    if (response.ok) return;

    const data = await response.json().catch(() => null);

    const detail = data?.detail;

    let message = `请求失败 (${response.status})`;

    if (typeof detail === "string") {
        message = detail;
    } else if (Array.isArray(detail)) {
        message = detail
            .map(error =>
                `${error.loc?.join(".") ?? "参数"}: ${error.msg}`
            )
            .join("\n");
    }

    throw new Error(message);
}

// 获取固定预设
export async function getPresets(): Promise<PresetCollection> {
    const response = await fetch(
        `${API_URL}/api/presets`
    );

    await checkResponse(response);

    return response.json();
}

// 获取年份预设
export async function getYearPreset(
    age: number
): Promise<PipelineConfig> {
    const response = await fetch(
        `${API_URL}/api/presets/year/${age}`
    );

    await checkResponse(response);

    return response.json();
}

// 图像处理
export async function processImage(
    file: File,
    config: PipelineConfig
): Promise<Blob> {
    const formData = new FormData();

    formData.append("file", file);
    formData.append(
        "config",
        JSON.stringify(config)
    );

    const response = await fetch(
        `${API_URL}/api/process`,
        {
            method: "POST",
            body: formData,
        }
    );

    await checkResponse(response);

    return response.blob();
}