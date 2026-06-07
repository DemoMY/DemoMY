import { NextRequest, NextResponse } from "next/server";
import { fal, MODEL } from "@/lib/fal";

export const maxDuration = 30;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: requestId } = await params;

  if (!requestId) {
    return NextResponse.json({ error: "Нет ID задачи" }, { status: 400 });
  }

  if (!process.env.FAL_KEY) {
    return NextResponse.json({ error: "FAL_KEY не настроен" }, { status: 503 });
  }

  try {
    // fal.ai TS types are incomplete — cast to full status union
    const status = await fal.queue.status(MODEL, {
      requestId,
      logs: false,
    }) as { status: "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED" | "FAILED" };

    // fal.ai statuses: IN_QUEUE, IN_PROGRESS, COMPLETED, FAILED
    if (status.status === "COMPLETED") {
      const result = await fal.queue.result(MODEL, { requestId });

      // The result data shape: { images: [{ url, width, height }] }
      const images = (result.data as { images?: { url: string }[] })?.images;
      const resultUrl = images?.[0]?.url;

      if (!resultUrl) {
        return NextResponse.json(
          { status: "error", error: "Нет изображения в результате" },
        );
      }

      return NextResponse.json({ status: "done", resultUrl });
    }

    if (status.status === "FAILED") {
      return NextResponse.json({
        status: "error",
        error: "Генерация завершилась с ошибкой. Попробуйте ещё раз.",
      });
    }

    // IN_QUEUE or IN_PROGRESS
    return NextResponse.json({
      status: status.status === "IN_PROGRESS" ? "processing" : "pending",
    });
  } catch (err) {
    console.error("[status] fal.ai error:", err);

    // Don't fail hard — the client will retry
    return NextResponse.json({ status: "pending" });
  }
}
