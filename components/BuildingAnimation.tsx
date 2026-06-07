"use client";

import { useEffect, useState } from "react";

interface Props {
  originalImage: string;
}

const STAGES = [
  { text: "Анализирую участок...", icon: "🔍" },
  { text: "Строю 3D модель...", icon: "📐" },
  { text: "Генерирую дом...", icon: "🧱" },
  { text: "Финишная обработка...", icon: "✨" },
];

const STAGE_DURATION = 5000;

export function BuildingAnimation({ originalImage }: Props) {
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Advance through stages over ~20 seconds
    const stageTimers = STAGES.map((_, i) => {
      if (i === 0) return null;
      return setTimeout(() => setStage(i), i * STAGE_DURATION);
    });

    // Smooth progress bar 0→95% over 22 seconds (last 5% waits for real result)
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(95, (elapsed / 22000) * 95);
      setProgress(pct);
    }, 200);

    return () => {
      stageTimers.forEach((t) => t && clearTimeout(t));
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-sm mx-auto">
      {/* Scanned image with scan line effect */}
      <div className="relative w-full overflow-hidden rounded-2xl bg-black aspect-[4/3]">
        <img
          src={originalImage}
          alt="Ваш участок"
          className="w-full h-full object-cover grayscale opacity-70"
        />

        {/* Scan line */}
        <div
          className="scan-line absolute left-0 right-0 h-[3px] pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(249,115,22,0.9) 50%, transparent)",
            boxShadow: "0 0 12px 4px rgba(249,115,22,0.4)",
          }}
        />

        {/* AI overlay label */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/70 backdrop-blur-sm px-2.5 py-1.5 rounded-full">
          <div className="w-1.5 h-1.5 bg-brand rounded-full animate-pulse" />
          <span className="text-xs text-brand font-medium">ИИ анализирует</span>
        </div>
      </div>

      {/* Stage label */}
      <div className="text-center space-y-3 w-full">
        <div className="flex items-center justify-center gap-2">
          <span className="text-xl">{STAGES[stage].icon}</span>
          <p className="text-white font-medium stage-pulse">{STAGES[stage].text}</p>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-surface-2 rounded-full h-1.5 overflow-hidden">
          <div
            className="h-full bg-brand rounded-full transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Stage dots */}
        <div className="flex items-center justify-center gap-2">
          {STAGES.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${
                  i < stage
                    ? "bg-brand/60 w-4"
                    : i === stage
                      ? "bg-brand w-6"
                      : "bg-surface-2 w-2"
                }`}
              />
            </div>
          ))}
        </div>

        <p className="text-gray-500 text-sm">~20 секунд</p>
      </div>
    </div>
  );
}
