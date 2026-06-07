"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { BuildingAnimation } from "@/components/BuildingAnimation";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { STYLES, StyleKey } from "@/lib/fal";
import {
  Download,
  Share2,
  RefreshCw,
  ChevronLeft,
  Sparkles,
} from "lucide-react";

type Status = "pending" | "processing" | "done" | "error";

interface JobResult {
  status: Status;
  resultUrl?: string;
  error?: string;
}

function GenerateContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const jobId = searchParams.get("id");
  const originalUrl = searchParams.get("o");
  const style = (searchParams.get("s") || "barnhouse") as StyleKey;

  const [status, setStatus] = useState<Status>("pending");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneRef = useRef(false);

  // Load original image from sessionStorage
  useEffect(() => {
    const preview = sessionStorage.getItem("originalPreview");
    setOriginalPreview(preview || originalUrl || null);
  }, [originalUrl]);

  const pollStatus = useCallback(async () => {
    if (!jobId || doneRef.current) return;

    try {
      const res = await fetch(`/api/status/${jobId}`);
      const data: JobResult = await res.json();

      setStatus(data.status);

      if (data.status === "done" && data.resultUrl) {
        doneRef.current = true;
        setResultUrl(data.resultUrl);
      } else if (data.status === "error") {
        doneRef.current = true;
        setErrorMsg(data.error || "Ошибка генерации");
      } else {
        // Still processing — poll again in 2.5 seconds
        pollRef.current = setTimeout(pollStatus, 2500);
      }
    } catch {
      pollRef.current = setTimeout(pollStatus, 3000);
    }
  }, [jobId]);

  useEffect(() => {
    if (!jobId) {
      router.replace("/");
      return;
    }
    pollStatus();
    return () => {
      if (pollRef.current) clearTimeout(pollRef.current);
    };
  }, [jobId, pollStatus, router]);

  // Download generated image with watermark (client-side canvas)
  const handleDownload = useCallback(async () => {
    if (!resultUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);

      // Watermark
      const margin = Math.round(canvas.width * 0.025);
      const fontSize = Math.round(canvas.width * 0.028);
      ctx.font = `bold ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";

      // Shadow for readability
      ctx.shadowColor = "rgba(0,0,0,0.8)";
      ctx.shadowBlur = 8;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fillText(
        "🏠 dom30sec.ru",
        canvas.width - margin,
        canvas.height - margin,
      );

      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `dom-${style}-dom30sec.jpg`;
        a.click();
        URL.revokeObjectURL(url);
      }, "image/jpeg", 0.92);
    };
    img.src = resultUrl;
  }, [resultUrl, style]);

  const handleShare = useCallback(async () => {
    if (!resultUrl) return;
    const text = `Вот как будет выглядеть мой дом в стиле "${STYLES[style]?.name}"! 🏠\nСоздал на dom30sec.ru за 30 секунд с помощью ИИ`;

    if (navigator.share) {
      try {
        await navigator.share({ text, url: "https://dom30sec.ru" });
        return;
      } catch {
        // Fall through to clipboard
      }
    }

    await navigator.clipboard.writeText(`${text}\n${resultUrl}`);
    alert("Ссылка скопирована!");
  }, [resultUrl, style]);

  const styleInfo = STYLES[style];

  return (
    <main className="min-h-screen bg-bg flex flex-col max-w-lg mx-auto">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-4 shrink-0">
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xl">🏠</span>
          <span className="font-bold text-white tracking-tight text-sm">
            Дом за 30 сек
          </span>
        </div>
        {styleInfo && (
          <div className="ml-auto flex items-center gap-1.5 bg-surface border border-surface-2 px-2.5 py-1 rounded-full">
            <span className="text-sm">{styleInfo.emoji}</span>
            <span className="text-xs text-gray-300">{styleInfo.name}</span>
          </div>
        )}
      </header>

      <div className="flex-1 flex flex-col px-4 pb-8 gap-6">
        {/* BUILDING ANIMATION */}
        {(status === "pending" || status === "processing") &&
          originalPreview && (
            <div className="flex-1 flex flex-col justify-center gap-6 animate-fade-up">
              <BuildingAnimation originalImage={originalPreview} />
            </div>
          )}

        {/* RESULT */}
        {status === "done" && resultUrl && originalPreview && (
          <div className="space-y-5 animate-fade-up">
            {/* Before/After slider */}
            <div>
              <BeforeAfterSlider before={originalPreview} after={resultUrl} />
            </div>

            {/* Style badge */}
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand" />
              <span className="text-sm text-gray-300">
                Стиль:{" "}
                <span className="text-white font-medium">
                  {styleInfo?.name}
                </span>
              </span>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleDownload}
                className="flex items-center justify-center gap-2 bg-brand hover:bg-brand-dark text-white font-semibold py-3.5 rounded-2xl transition-all active:scale-95"
              >
                <Download className="w-4 h-4" />
                Скачать
              </button>
              <button
                onClick={handleShare}
                className="flex items-center justify-center gap-2 bg-surface border border-surface-2 hover:border-brand/50 text-white font-semibold py-3.5 rounded-2xl transition-all active:scale-95"
              >
                <Share2 className="w-4 h-4" />
                Поделиться
              </button>
            </div>

            {/* Viral block */}
            <div className="bg-surface rounded-2xl p-4 border border-surface-2 space-y-3">
              <p className="text-white font-medium text-sm">
                Покажи друзьям и соседям! 🏡
              </p>
              <p className="text-gray-500 text-xs leading-relaxed">
                Отправь результат в WhatsApp или поделись в Instagram — пусть
                все увидят как будет выглядеть твой дом.
              </p>
              <div className="flex gap-2 text-xs">
                <span className="bg-brand/10 text-brand px-2 py-1 rounded-full border border-brand/20">
                  Бесплатно
                </span>
                <span className="bg-surface-2 text-gray-400 px-2 py-1 rounded-full border border-surface-2">
                  С водяным знаком
                </span>
              </div>
            </div>

            {/* Try again */}
            <button
              onClick={() => router.push("/")}
              className="w-full flex items-center justify-center gap-2 text-gray-400 hover:text-white py-3 rounded-2xl border border-surface-2 hover:border-brand/30 transition-all text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Попробовать другой стиль
            </button>
          </div>
        )}

        {/* ERROR */}
        {status === "error" && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 animate-fade-up">
            <div className="text-center space-y-3">
              <div className="text-5xl">😕</div>
              <h2 className="text-xl font-bold text-white">
                Что-то пошло не так
              </h2>
              <p className="text-gray-400 text-sm">
                {errorMsg || "Не удалось сгенерировать изображение"}
              </p>
            </div>
            <button
              onClick={() => router.push("/")}
              className="flex items-center gap-2 bg-brand text-white font-semibold px-6 py-3 rounded-2xl transition-all active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              Попробовать снова
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default function GeneratePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg flex items-center justify-center">
          <div className="text-brand animate-pulse text-4xl">🏠</div>
        </div>
      }
    >
      <GenerateContent />
    </Suspense>
  );
}
