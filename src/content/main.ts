import { fetchActiveProceedings, fetchUpdates } from "./api";
import { findActiveProceedingsCard } from "./pageObserver";
import {
  insertLoadingSection,
  renderEmpty,
  renderError,
  renderUpdates
} from "./ui";
import {
  getSelectedLocale,
  observeLanguageChanges,
  type SupportedLocale
} from "../utils/i18n";
import { replaceMainLogo } from "./logo";
import type { ProceedingUpdate } from "../types/proceedings";

const inpolOrigin = "https://inpol.mazowieckie.pl";
const sectionId = "inpol-statuses-and-updates";
let loadedCard: HTMLElement | null = null;
let routeCheckTimer: number | null = null;
let lastRoute = "";
let lastLocale: SupportedLocale | null = null;
let cachedUpdates: ProceedingUpdate[] | null = null;
let cachedState: "empty" | "error" | "updates" | null = null;
let dataLoading = false;

function isHomePage(): boolean {
  return window.location.origin === inpolOrigin &&
    (window.location.pathname === "/home" || window.location.pathname === "/home/");
}

async function loadUpdates(activeCard: HTMLElement): Promise<void> {
  const section = insertLoadingSection(activeCard);
  if (cachedState !== null) {
    if (cachedState === "empty") renderEmpty(section);
    if (cachedState === "error") renderError(section);
    if (cachedState === "updates") renderUpdates(section, cachedUpdates ?? []);
    return;
  }
  if (dataLoading) return;
  dataLoading = true;

  try {
    const proceedings = await fetchActiveProceedings();
    const eligibleCount = proceedings.filter(
      (proceeding) => proceeding.status !== 1 && proceeding.status !== 14
    ).length;

    if (eligibleCount === 0) {
      cachedState = "empty";
      renderEmpty(section);
      return;
    }

    const updates = await fetchUpdates(proceedings);
    if (updates.length === 0) {
      cachedState = "error";
      renderError(section);
    } else {
      cachedUpdates = updates;
      cachedState = "updates";
      renderUpdates(section, updates);
    }
  } catch {
    cachedState = "error";
    renderError(section);
  } finally {
    dataLoading = false;
  }
}

function removeSection(): void {
  document.getElementById(sectionId)?.remove();
  loadedCard = null;
}

function checkRouteAndCard(): void {
  replaceMainLogo();
  const route = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  const locale = getSelectedLocale();

  if (!isHomePage()) {
    if (lastRoute !== route) removeSection();
    lastRoute = route;
    lastLocale = locale;
    return;
  }

  const activeCard = findActiveProceedingsCard();
  if (!activeCard) return;

  if (lastRoute !== route || loadedCard !== activeCard || lastLocale !== locale) {
    loadedCard = activeCard;
    void loadUpdates(activeCard);
  }
  lastRoute = route;
  lastLocale = locale;
}

const pageObserver = new MutationObserver(checkRouteAndCard);
pageObserver.observe(document.documentElement, {
  childList: true,
  subtree: true
});

window.addEventListener("popstate", checkRouteAndCard);
window.addEventListener("hashchange", checkRouteAndCard);

const originalPushState = history.pushState;
const originalReplaceState = history.replaceState;
history.pushState = function (...args) {
  originalPushState.apply(this, args);
  window.setTimeout(checkRouteAndCard, 0);
};
history.replaceState = function (...args) {
  originalReplaceState.apply(this, args);
  window.setTimeout(checkRouteAndCard, 0);
};

routeCheckTimer = window.setInterval(checkRouteAndCard, 500);
observeLanguageChanges(() => {
  const section = document.getElementById(sectionId);
  if (!section) {
    window.setTimeout(() => {
      const activeCard = findActiveProceedingsCard();
      if (activeCard) void loadUpdates(activeCard);
      lastLocale = getSelectedLocale();
    }, 0);
    return;
  }

  if (cachedState === "empty") renderEmpty(section);
  if (cachedState === "error") renderError(section);
  if (cachedState === "updates") renderUpdates(section, cachedUpdates ?? []);
  lastLocale = getSelectedLocale();
});
checkRouteAndCard();
