import { useTranslation } from "react-i18next";
export default function LangSwitch({ className = "" }) {
  const { i18n } = useTranslation();
  const next = i18n.language === "bn" ? "en" : "bn";
  return (
    <button className={`rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold hover:bg-slate-50 ${className}`} onClick={() => i18n.changeLanguage(next)} aria-label="Language">
      {i18n.language === "bn" ? "EN" : "বাং"}
    </button>
  );
}
