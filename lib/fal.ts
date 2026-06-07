import { fal } from "@fal-ai/client";

fal.config({ credentials: process.env.FAL_KEY });

export const MODEL = "fal-ai/flux/dev/image-to-image";

export const STYLES = {
  barnhouse: {
    name: "Барнхаус",
    emoji: "🌾",
    description: "Дерево и металл",
    prompt:
      "modern barnhouse style house, dark weathered wood and corrugated metal siding, large gabled roof, farmhouse aesthetic with oversized windows, rustic yet contemporary design",
  },
  scandinavian: {
    name: "Скандинавский",
    emoji: "❄️",
    description: "Светлый минимализм",
    prompt:
      "scandinavian minimalist house, white or light gray render, simple pitched roof, floor-to-ceiling panoramic windows, clean geometric lines, nordic architecture",
  },
  "russian-estate": {
    name: "Русская усадьба",
    emoji: "🏛️",
    description: "Классика и история",
    prompt:
      "classical russian manor house with neoclassical columns, ornate wooden trim and carvings, symmetrical facade, traditional pitched roof, grand entrance with portico",
  },
  "a-frame": {
    name: "А-фрейм",
    emoji: "⛰️",
    description: "Горный шале",
    prompt:
      "A-frame house with steep triangular roof extending to ground level, massive glass facade at gable end, cozy mountain chalet style, dramatic architectural silhouette",
  },
  "brick-modern": {
    name: "Кирпич Модерн",
    emoji: "🧱",
    description: "Прочность + стиль",
    prompt:
      "modern brick house, contemporary architecture with exposed red-brown brickwork, flat or low-pitched roof, large windows in dark frames, mixed materials combining brick and concrete",
  },
  minimalism: {
    name: "Минимализм",
    emoji: "◻️",
    description: "Чистые линии",
    prompt:
      "ultra-minimalist modern house, pure white rendered facade, completely flat roof, full-height glass walls, pure geometric cubic forms, negative space architecture",
  },
} as const;

export type StyleKey = keyof typeof STYLES;

export function buildPrompt(styleKey: StyleKey): string {
  const style = STYLES[styleKey];
  return (
    `${style.prompt}. ` +
    `Keep the exact same landscape, terrain, trees, horizon line, sky, and camera perspective. ` +
    `Replace only the empty plot or existing structure with the beautiful new house. ` +
    `Photorealistic architectural rendering, professional photography, golden hour warm lighting, ` +
    `sharp focus, high resolution, photorealism, best quality.`
  );
}

export const NEGATIVE_PROMPT =
  "blurry, low quality, cartoon, illustration, painting, different camera angle, " +
  "changed landscape background, floating house, unrealistic proportions, distorted, " +
  "ugly, deformed, watermark, text, logo, bad architecture";

export { fal };
