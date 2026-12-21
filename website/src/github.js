// Shared by the download page, the release verifier and the GitHub README updater.
export const languages = {
  en: "English",
  zh: "简体中文",
  "zh-TW": "繁體中文",
  ja: "日本語",
  ru: "Русский",
  fa: "فارسی",
  ar: "العربية",
  tr: "Türkçe",
  vi: "Tiếng Việt",
  id: "Bahasa Indonesia",
  my: "မြန်မာ",
  ur: "اردو",
  hi: "हिन्दी",
  bn: "বাংলা",
  uk: "Українська",
  es: "Español",
  "pt-BR": "Português",
  fr: "Français",
};
export const pathFor = (code) =>
  code === "en"
    ? "README.md"
    : code === "zh"
      ? "README.zh.md"
      : `docs/i18n/README.${code}.md`;

export const packages = {
  arm64: "android-arm64-v8a.apk",
  arm32: "android-armeabi-v7a.apk",
  x86: "android-x86_64.apk",
  exe: "windows-amd64-setup.exe",
  zip: "windows-amd64.zip",
  dmg: "macos-universal-adhoc.dmg",
  deb: "linux-x64.deb",
  rpm: "linux-x64.rpm",
  appimage: "linux-x64.AppImage",
  aab: "android.aab",
};
