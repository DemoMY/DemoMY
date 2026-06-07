"use client";

import { STYLES, StyleKey } from "@/lib/fal";
import { clsx } from "clsx";

interface Props {
  selected: StyleKey;
  onSelect: (style: StyleKey) => void;
}

export function StylePicker({ selected, onSelect }: Props) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {(Object.entries(STYLES) as [StyleKey, (typeof STYLES)[StyleKey]][]).map(
        ([key, style]) => (
          <button
            key={key}
            onClick={() => onSelect(key)}
            className={clsx(
              "relative flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all duration-200 active:scale-95",
              selected === key
                ? "border-brand bg-brand/10 shadow-[0_0_16px_rgba(249,115,22,0.3)]"
                : "border-surface-2 bg-surface hover:border-brand/50",
            )}
          >
            {selected === key && (
              <div className="absolute top-2 right-2 w-4 h-4 bg-brand rounded-full flex items-center justify-center">
                <svg
                  width="10"
                  height="8"
                  viewBox="0 0 10 8"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1 4L3.5 6.5L9 1"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
            <span className="text-2xl">{style.emoji}</span>
            <span
              className={clsx(
                "text-xs font-semibold leading-tight text-center",
                selected === key ? "text-white" : "text-gray-300",
              )}
            >
              {style.name}
            </span>
            <span className="text-[10px] text-gray-500 text-center leading-tight">
              {style.description}
            </span>
          </button>
        ),
      )}
    </div>
  );
}
