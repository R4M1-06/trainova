import { displayNames } from "./translations.js";

function normalizeArabic(value) {
  return String(value)
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ی/g, "ي")
    .replace(/ک/g, "ك")
    .toLocaleLowerCase();
}

export function localizedSearchTerms(prefix, query) {
  const normalizedQuery = normalizeArabic(query).trim();
  if (!normalizedQuery) return [];

  return Object.entries(displayNames.ar)
    .filter(([key, localized]) =>
      key.startsWith(`${prefix}.`) && normalizeArabic(localized).includes(normalizedQuery)
    )
    .map(([key]) => key.slice(prefix.length + 1));
}
