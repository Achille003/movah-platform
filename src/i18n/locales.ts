export const locales = [
  { code: "ja", label: "日本語", intl: "ja-JP" },
  { code: "en", label: "English", intl: "en-US" },
  { code: "fr", label: "Français", intl: "fr-FR" },
  { code: "sw", label: "Kiswahili", intl: "sw-KE" },
  { code: "si", label: "සිංහල", intl: "si-LK" },
  { code: "zh", label: "简体中文", intl: "zh-CN" },
  { code: "ko", label: "한국어", intl: "ko-KR" },
  { code: "vi", label: "Tiếng Việt", intl: "vi-VN" },
  { code: "pt", label: "Português", intl: "pt-BR" },
  { code: "es", label: "Español", intl: "es-ES" },
  { code: "ne", label: "नेपाली", intl: "ne-NP" },
] as const;

export type Locale = (typeof locales)[number]["code"];
export const defaultLocale: Locale = "ja";
export const isLocale = (v: unknown): v is Locale => locales.some((l) => l.code === v);
