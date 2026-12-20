import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import bn from "./bn";

const saved = typeof localStorage !== "undefined" ? localStorage.getItem("lang") : null;

// English text lives next to each t() call as the default value; Bangla is the dictionary.
i18n.use(initReactI18next).init({
  resources: { bn: { translation: bn } },
  lng: saved === "en" ? "en" : "bn",
  fallbackLng: false,
  interpolation: { escapeValue: false },
  returnEmptyString: false,
  keySeparator: false,
});

i18n.on("languageChanged", (l) => {
  try { localStorage.setItem("lang", l); } catch {}
  document.documentElement.lang = l;
});
document.documentElement.lang = i18n.language;

export default i18n;
