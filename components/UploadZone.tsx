"use client";

import { useRef, useState, useCallback } from "react";
import { Upload, Camera } from "lucide-react";
import { clsx } from "clsx";

interface Props {
  onSelect: (file: File) => void;
}

export function UploadZone({ onSelect }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      if (file.size > 15 * 1024 * 1024) {
        alert("Файл слишком большой. Максимум 15 МБ.");
        return;
      }
      onSelect(file);
    },
    [onSelect],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  return (
    <div className="w-full max-w-sm mx-auto space-y-3">
      {/* Main drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={clsx(
          "relative flex flex-col items-center justify-center gap-4 p-8 rounded-3xl border-2 border-dashed cursor-pointer transition-all duration-200",
          isDragging
            ? "border-brand bg-brand/10 scale-105"
            : "border-surface-2 bg-surface hover:border-brand/60 hover:bg-brand/5 active:scale-95",
        )}
      >
        <div
          className={clsx(
            "w-16 h-16 rounded-2xl flex items-center justify-center transition-colors",
            isDragging ? "bg-brand/20" : "bg-surface-2",
          )}
        >
          <Upload
            className={clsx(
              "w-7 h-7",
              isDragging ? "text-brand" : "text-gray-400",
            )}
          />
        </div>
        <div className="text-center">
          <p className="text-white font-medium">Загрузить из галереи</p>
          <p className="text-gray-500 text-sm mt-1">JPG, PNG — до 15 МБ</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={onFileChange}
          className="hidden"
        />
      </div>

      {/* Camera button */}
      <button
        onClick={() => cameraInputRef.current?.click()}
        className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl bg-surface border border-surface-2 text-gray-300 hover:border-brand/50 hover:text-white transition-all active:scale-95"
      >
        <Camera className="w-5 h-5 text-brand" />
        <span className="font-medium">Сфотографировать</span>
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={onFileChange}
          className="hidden"
        />
      </button>
    </div>
  );
}
