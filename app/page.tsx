"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { UploadZone } from "@/components/UploadZone";
import { StylePicker } from "@/components/StylePicker";
import { StyleKey, STYLES } from "@/lib/fal";
import { ArrowRight, ChevronLeft, Loader2 } from "lucide-react";

type Step = "upload" | "style" | "submitting";

export default function HomePage() {
  const [step, setStep] = useState<Step>("upload");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<StyleKey>("barnhouse");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleImageSelect = useCallback((file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
    setStep("style");
  }, []);

  const handleSubmit = async () => {
    if (!imageFile || !imagePreview) return;
    setError(null);
    setStep("submitting");

    try {
      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("style", selectedStyle);

      const res = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Ошибка сервера");
      }

      const { jobId, originalUrl } = await res.json();

      // Store original image for the generate page (client-side only)
      sessionStorage.setItem("originalPreview", imagePreview);
      sessionStorage.setItem("generationStyle", selectedStyle);

      router.push(
        `/generate?id=${jobId}&o=${encodeURIComponent(originalUrl)}&s=${selectedStyle}`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Что-то пошло не так");
      setStep("style");
    }
  };

  return (
    <main className="min-h-screen bg-bg flex flex-col max-w-lg mx-auto">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏠</span>
          <span className="font-bold text-white tracking-tight">
            Дом за 30 сек
          </span>
        </div>
        <span className="text-xs text-gray-500 bg-surface px-2.5 py-1 rounded-full border border-surface-2">
          Бесплатно
        </span>
      </header>

      {/* STEP 1: Upload */}
      {step === "upload" && (
        <section className="flex-1 flex flex-col items-center justify-center px-5 gap-10 pb-16">
          <div className="text-center space-y-3 animate-fade-up">
            <h1 className="text-[2rem] font-bold leading-tight tracking-tight">
              Построй дом мечты
              <br />
              <span className="text-brand">за 30 секунд</span>
            </h1>
            <p className="text-gray-400 leading-relaxed">
              Загрузи фото участка или старого дома —<br />
              ИИ покажет как будет выглядеть твой новый дом
            </p>
          </div>

          <UploadZone onSelect={handleImageSelect} />

          <div className="text-center space-y-1">
            <p className="text-gray-500 text-xs">
              Бесплатно · С водяным знаком · Без регистрации
            </p>
            <p className="text-gray-600 text-xs">~20 секунд на генерацию</p>
          </div>
        </section>
      )}

      {/* STEP 2: Style selection */}
      {(step === "style" || step === "submitting") && (
        <section className="flex-1 flex flex-col px-4 pt-2 pb-6 gap-5 overflow-y-auto">
          {/* Preview + change button */}
          <div className="relative shrink-0">
            <img
              src={imagePreview!}
              alt="Ваш участок"
              className="w-full h-52 object-cover rounded-2xl"
            />
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/40 to-transparent" />
            <button
              onClick={() => setStep("upload")}
              className="absolute top-3 left-3 flex items-center gap-1 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full hover:bg-black/80 transition-colors"
            >
              <ChevronLeft className="w-3 h-3" />
              Изменить фото
            </button>
            <div className="absolute bottom-3 left-3">
              <span className="text-white/80 text-xs bg-black/50 px-2 py-1 rounded-full">
                📍 Ваш участок
              </span>
            </div>
          </div>

          {/* Style picker */}
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">
              Выберите стиль дома
            </h2>
            <StylePicker selected={selectedStyle} onSelect={setSelectedStyle} />
          </div>

          {/* Selected style info */}
          <div className="bg-surface rounded-2xl p-4 border border-surface-2 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xl">{STYLES[selectedStyle].emoji}</span>
              <span className="text-white font-medium">
                {STYLES[selectedStyle].name}
              </span>
            </div>
            <p className="text-gray-500 text-sm">
              {STYLES[selectedStyle].description}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-900/30 border border-red-800 rounded-xl px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            onClick={handleSubmit}
            disabled={step === "submitting"}
            className="w-full flex items-center justify-center gap-2 bg-brand hover:bg-brand-dark disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-2xl text-lg transition-all active:scale-95 shrink-0"
          >
            {step === "submitting" ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Отправляем проект...
              </>
            ) : (
              <>
                Построить дом
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>

          <p className="text-gray-600 text-xs text-center">
            ~20 секунд · Бесплатно с водяным знаком
          </p>
        </section>
      )}
    </main>
  );
}
