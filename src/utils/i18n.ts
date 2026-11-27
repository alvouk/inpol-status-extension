export type SupportedLocale = "en" | "pl" | "ru" | "ua";

export interface LocalizedText {
  title: string;
  loading: string;
  empty: string;
  error: string;
  caseNumber: string;
  status: string;
  lastUpdate: string;
}

let localeOverride: SupportedLocale | null = null;
let observedLocale: SupportedLocale | null = null;

const texts: Record<SupportedLocale, LocalizedText> = {
  en: {
    title: "Statuses and updates",
    loading: "Loading updates...",
    empty: "No active status updates.",
    error: "Unable to load status updates.",
    caseNumber: "Case number",
    status: "Status",
    lastUpdate: "Last update"
  },
  pl: {
    title: "Statusy i aktualizacje",
    loading: "Ładowanie aktualizacji...",
    empty: "Brak aktywnych aktualizacji statusów.",
    error: "Nie udało się wczytać aktualizacji statusów.",
    caseNumber: "Numer sprawy",
    status: "Status",
    lastUpdate: "Ostatnia aktualizacja"
  },
  ru: {
    title: "Статусы и обновления",
    loading: "Загрузка обновлений...",
    empty: "Нет активных обновлений статусов.",
    error: "Не удалось загрузить обновления статусов.",
    caseNumber: "Номер дела",
    status: "Статус",
    lastUpdate: "Последнее обновление"
  },
  ua: {
    title: "Статуси та оновлення",
    loading: "Завантаження оновлень...",
    empty: "Немає активних оновлень статусів.",
    error: "Не вдалося завантажити оновлення статусів.",
    caseNumber: "Номер справи",
    status: "Статус",
    lastUpdate: "Останнє оновлення"
  }
};

export function getSelectedLocale(): SupportedLocale {
  if (localeOverride) return localeOverride;

  const activeLanguage = document.querySelector<HTMLElement>(
    "nav.nav--lang li.nav__item.is-active a.nav__link"
  );
  const code = activeLanguage?.textContent?.trim().toLowerCase();
  if (code === "pl") return "pl";
  if (code === "ru") return "ru";
  if (code === "ua") return "ua";
  if (code === "en") return "en";
  return "en";
}

function normalizeLanguageCode(code: string | null | undefined): SupportedLocale | null {
  const normalized = code?.trim().toLowerCase()
    .replace(/[-_].*$/, "")
    .replace(/^rus(?:ian)?$/, "ru")
    .replace(/^uk(?:rainian)?$/, "ua");
  if (normalized === "en" || normalized === "pl" ||
      normalized === "ru" || normalized === "ua") {
    return normalized;
  }
  return null;
}

export function observeLanguageChanges(
  onLanguageChange: (locale: SupportedLocale) => void
): () => void {
  const notifyLocale = (locale: SupportedLocale): void => {
    localeOverride = locale;
    observedLocale = locale;
    onLanguageChange(locale);
    window.setTimeout(() => onLanguageChange(locale), 50);
    window.setTimeout(() => onLanguageChange(locale), 250);
  };

  const applyActiveLocale = (): void => {
    const activeLanguage = document.querySelector<HTMLElement>(
      "nav.nav--lang li.nav__item.is-active a.nav__link"
    );
    const locale = normalizeLanguageCode(activeLanguage?.textContent);
    if (!locale || locale === observedLocale) return;

    notifyLocale(locale);
  };

  const handler = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const link = target.closest<HTMLAnchorElement>(
      "nav.nav--lang li.nav__item a.nav__link"
    );
    if (!link) return;

    const locale = normalizeLanguageCode(link.textContent);
    if (!locale) return;

    notifyLocale(locale);
  };

  document.addEventListener("click", handler, true);
  const observer = new MutationObserver(applyActiveLocale);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
    childList: true,
    subtree: true
  });
  applyActiveLocale();

  return () => {
    document.removeEventListener("click", handler, true);
    observer.disconnect();
  };
}

export function getLocalizedText(locale: SupportedLocale): LocalizedText {
  return texts[locale];
}
