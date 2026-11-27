export function findActiveProceedingsCard(): HTMLElement | null {
  const headings = Array.from(document.querySelectorAll<HTMLElement>("h1, h2, h3"));

  for (const heading of headings) {
    const text = heading.textContent?.replace(/\s+/g, " ").trim() ?? "";
    if (
      /moje\s+aktywne\s+sprawy/i.test(text) ||
      /my\s+active\s+cases/i.test(text)
    ) {
      return heading.closest<HTMLElement>(".card--border") ??
        heading.closest<HTMLElement>("section, direct-active-proceedings") ??
        heading.parentElement;
    }
  }

  return null;
}

export function observeActiveProceedings(
  onReady: (card: HTMLElement) => void
): () => void {
  let initialized = false;

  const tryInitialize = (): void => {
    if (initialized) return;
    const card = findActiveProceedingsCard();
    if (!card) return;

    initialized = true;
    observer.disconnect();
    onReady(card);
  };

  const observer = new MutationObserver(tryInitialize);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  tryInitialize();

  return () => observer.disconnect();
}
