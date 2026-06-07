import { NextRequest, NextResponse } from "next/server";
import { fal, buildPrompt, NEGATIVE_PROMPT, MODEL, STYLES } from "@/lib/fal";
import type { StyleKey } from "@/lib/fal";

export const maxDuration = 60; // Allow up to 60s for this route (Vercel Pro)

export async function POST(request: NextRequest) {
  if (!process.env.FAL_KEY) {
    return NextResponse.json(
      {
        error:
          "FAL_KEY не настроен. Добавьте переменную окружения FAL_KEY в .env.local",
      },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Не удалось прочитать форму" },
      { status: 400 },
    );
  }

  const image = formData.get("image") as File | null;
  const style = formData.get("style") as StyleKey | null;

  if (!image || !(image instanceof File)) {
    return NextResponse.json(
      { error: "Изображение не найдено" },
      { status: 400 },
    );
  }

  if (!style || !STYLES[style]) {
    return NextResponse.json(
      { error: "Неверный стиль" },
      { status: 400 },
    );
  }

  if (image.size > 15 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Файл слишком большой. Максимум 15 МБ." },
      { status: 400 },
    );
  }

  try {
    // 1. Upload original image to fal.ai storage
    const originalUrl = await fal.storage.upload(image);

    // 2. Build prompt for chosen style
    const prompt = buildPrompt(style);

    // 3. Submit to fal.ai generation queue (non-blocking)
    // Cast to any: fal.ai TS types are narrower than the actual API surface
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const submitFn = fal.queue.submit as (model: string, opts: { input: any }) => Promise<{ request_id: string }>;
    const { request_id } = await submitFn(MODEL, {
      input: {
        image_url: originalUrl,
        prompt,
        negative_prompt: NEGATIVE_PROMPT,
        strength: 0.72,
        num_inference_steps: 28,
        guidance_scale: 3.5,
        num_images: 1,
        output_format: "jpeg",
        output_quality: 92,
      },
    });

    return NextResponse.json({
      jobId: request_id,
      originalUrl,
    });
  } catch (err) {
    console.error("[generate] fal.ai error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Ошибка подключения к сервису генерации",
      },
      { status: 502 },
    );
  }
}
