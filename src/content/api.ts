import type { ActiveProceeding, ProceedingUpdate } from "../types/proceedings";
import { getSelectedLocale, type SupportedLocale } from "../utils/i18n";

const REQUEST_TIMEOUT_MS = 15_000;
const CONCURRENT_REQUESTS = 4;

function unwrapArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];

  const record = payload as Record<string, unknown>;
  for (const key of ["items", "results", "data", "proceedings"]) {
    if (Array.isArray(record[key])) return record[key] as unknown[];
  }
  return [];
}

function getString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function getNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) {
    return Number(value);
  }
  return undefined;
}

function getStatusLabel(
  record: Record<string, unknown>,
  locale: SupportedLocale
): string | undefined {
  for (const key of ["statusLabel", "statusName", "statusText"]) {
    const label = getString(record[key]);
    if (label) return label;
  }

  for (const key of ["status", "statusInfo"]) {
    const value = record[key];
    if (value && typeof value === "object") {
      const status = value as Record<string, unknown>;
      const localizedKeys: Record<SupportedLocale, string[]> = {
        pl: ["polish", "name", "label"],
        en: ["english", "name", "label"],
        ru: ["russian", "name", "label"],
        ua: ["ukrainian", "name", "label"]
      };
      let label: string | undefined;
      for (const key of localizedKeys[locale]) {
        label = getString(status[key]);
        if (label) break;
      }
      if (!label) {
        label = getString(status.english) ??
          getString(status.polish) ??
          getString(status.name) ??
          getString(status.label);
      }
      if (label) return label;
    }
  }
  return undefined;
}

function getBrowserAccessToken(): string | undefined {
  for (const storage of [window.sessionStorage, window.localStorage]) {
    try {
      const value = storage.getItem("access_token");
      if (!value) continue;

      const token = value.replace(/^"+|"+$/g, "").trim();
      if (token) return token;
    } catch {
      // Storage may be unavailable in restricted browser contexts.
    }
  }
  return undefined;
}

async function fetchJson(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const headers = new Headers({
      Accept: "application/json, text/plain, */*"
    });
    const token = getBrowserAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(url, {
      credentials: "include",
      headers,
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return await response.json();
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function fetchActiveProceedings(): Promise<ActiveProceeding[]> {
  const payload = await fetchJson("/api/foreigner/active-proceedings");
  const locale = getSelectedLocale();
  return unwrapArray(payload).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as Record<string, unknown>;
    const id = getString(record.proceedingsId) ??
      getString(record.id) ??
      getString(record.proceedingId);
    const status = getNumber(record.status) ??
      getNumber(record.statusId);
    if (!id || status === undefined) return [];

    return [{
      id,
      signature: getString(record.signature),
      status,
      statusLabel: getStatusLabel(record, locale)
    }];
  });
}

function getEditDate(payload: unknown): string | undefined {
  if (!payload || typeof payload !== "object") return undefined;
  const record = payload as Record<string, unknown>;
  return getString(record.editDate) ??
    getString(record.updateDate) ??
    getString(record.lastUpdateDate);
}

export function statusLabel(
  status: number,
  exposedLabel?: string,
  locale: SupportedLocale = getSelectedLocale()
): string {
  const labels: Record<SupportedLocale, Record<number, string>> = {
    en: {
      1: "New",
      2: "In progress - signature assigned",
      3: "In progress - formal deficiencies notice",
      4: "In progress",
      5: "In progress",
      6: "In progress",
      7: "In progress - second instance",
      8: "In progress",
      9: "In progress",
      10: "Decision signed",
      11: "Decision signed",
      12: "Decision signed",
      13: "Documents ready for collection",
      14: "Completed",
      15: "Completed",
      16: "Completed",
      17: "Completed",
      18: "Completed",
      19: "Completed",
      20: "Case files on loan",
      21: "Suspended",
      22: "Opinion forwarded"
    },
    pl: {
      1: "Nowa",
      2: "W toku - nadana sygnatura",
      3: "W toku - wezwanie o braki formalne",
      4: "W toku",
      5: "W toku",
      6: "W toku",
      7: "W toku - II instancja",
      8: "W toku",
      9: "W toku",
      10: "Decyzja podpisana",
      11: "Decyzja podpisana",
      12: "Decyzja podpisana",
      13: "Dokumenty do odbioru",
      14: "Zakończona",
      15: "Zakończona",
      16: "Zakończona",
      17: "Zakończona",
      18: "Zakończona",
      19: "Zakończona",
      20: "Akta sprawy wypożyczone",
      21: "Zawieszona",
      22: "Opinia przekazana"
    },
    ru: {
      1: "Новая",
      2: "В процессе - присвоен номер",
      3: "В процессе - запрос о формальных недостатках",
      4: "В процессе",
      5: "В процессе",
      6: "В процессе",
      7: "В процессе - вторая инстанция",
      8: "В процессе",
      9: "В процессе",
      10: "Решение подписано",
      11: "Решение подписано",
      12: "Решение подписано",
      13: "Документы готовы к выдаче",
      14: "Завершена",
      15: "Завершена",
      16: "Завершена",
      17: "Завершена",
      18: "Завершена",
      19: "Завершена",
      20: "Дело на временном пользовании",
      21: "Приостановлена",
      22: "Заключение передано"
    },
    ua: {
      1: "Нова",
      2: "В процесі - присвоєний номер",
      3: "В процесі - запит щодо формальних недоліків",
      4: "В процесі",
      5: "В процесі",
      6: "В процесі",
      7: "В процесі - друга інстанція",
      8: "В процесі",
      9: "В процесі",
      10: "Рішення підписано",
      11: "Рішення підписано",
      12: "Рішення підписано",
      13: "Документи готові до видачі",
      14: "Завершена",
      15: "Завершена",
      16: "Завершена",
      17: "Завершена",
      18: "Завершена",
      19: "Завершена",
      20: "Справа тимчасово видана",
      21: "Призупинена",
      22: "Висновок передано"
    }
  };
  return labels[locale][status] ?? exposedLabel ?? String(status);
}

export async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  mapper: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = [];
  let nextIndex = 0;

  async function worker(): Promise<void> {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      results[index] = await mapper(items[index]);
    }
  }

  await Promise.all(
    Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, worker)
  );
  return results;
}

export async function fetchUpdates(
  proceedings: ActiveProceeding[]
): Promise<ProceedingUpdate[]> {
  const eligible = proceedings.filter(
    (proceeding) => proceeding.status !== 1 && proceeding.status !== 14
  );
  if (eligible.length === 0) return [];
  const locale = getSelectedLocale();

  const updates = await mapWithConcurrency(
    eligible,
    CONCURRENT_REQUESTS,
    async (proceeding): Promise<ProceedingUpdate | null> => {
      try {
        const payload = await fetchJson(
          `/api/proceedings/${encodeURIComponent(proceeding.id)}`
        );
        if (!payload || typeof payload !== "object") return null;

        const record = payload as Record<string, unknown>;
        const editDate = getEditDate(record);
        if (!editDate) return null;

        const detailStatus = getNumber(record.status) ?? proceeding.status;
        const signature = getString(record.signature) ??
          proceeding.signature ??
          proceeding.id;

        return {
          id: proceeding.id,
          signature,
          status: detailStatus,
          statusLabel: statusLabel(
            detailStatus,
            getStatusLabel(record, locale) ?? proceeding.statusLabel,
            locale
          ),
          editDate
        };
      } catch {
        return null;
      }
    }
  );

  return updates
    .filter((update): update is ProceedingUpdate => update !== null)
    .sort((a, b) => {
      const aTime = Date.parse(a.editDate);
      const bTime = Date.parse(b.editDate);
      return (Number.isNaN(bTime) ? 0 : bTime) -
        (Number.isNaN(aTime) ? 0 : aTime);
    });
}
