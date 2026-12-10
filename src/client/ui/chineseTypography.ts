export const chineseTypographyKey = "openhao.chinese-font.v1";
export const chineseFonts = ["default", "kai", "song", "hei"] as const;
export const chineseSizes = [80, 90, 100, 110, 125, 150] as const;
export const chineseWeights = ["default", "400", "700"] as const;
export type ChineseTypography = {
  font: (typeof chineseFonts)[number];
  size: (typeof chineseSizes)[number];
  weight: (typeof chineseWeights)[number];
};
export const defaultChineseTypography: ChineseTypography = {
  font: "default",
  size: 100,
  weight: "default",
};

/** Retain the former font-only preference and reject unsupported stored values. */
export function parseChineseTypography(raw: string | null): ChineseTypography {
  if (chineseFonts.some((font) => font === raw))
    return {
      ...defaultChineseTypography,
      font: raw as ChineseTypography["font"],
    };
  try {
    const value: unknown = JSON.parse(raw ?? "null");
    if (!value || typeof value !== "object")
      return { ...defaultChineseTypography };
    const data = value as Record<string, unknown>;
    return {
      font: chineseFonts.find((font) => font === data.font) ?? "default",
      size: chineseSizes.find((size) => size === data.size) ?? 100,
      weight:
        chineseWeights.find((weight) => weight === data.weight) ?? "default",
    };
  } catch {
    return { ...defaultChineseTypography };
  }
}
