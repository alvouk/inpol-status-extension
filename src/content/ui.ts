import type { ProceedingUpdate } from "../types/proceedings";
import { formatUpdateDate } from "../utils/date";
import { getLocalizedText, getSelectedLocale } from "../utils/i18n";
import { statusLabel } from "./api";

export const SECTION_ID = "inpol-statuses-and-updates";

function createCard(): HTMLElement {
  const card = document.createElement("div");
  card.id = SECTION_ID;
  card.className = "card card--border";
  return card;
}

export function insertLoadingSection(activeCard: HTMLElement): HTMLElement {
  const existing = document.getElementById(SECTION_ID);
  const text = getLocalizedText(getSelectedLocale());
  if (existing) {
    activeCard.before(existing);
    const heading = existing.querySelector<HTMLElement>(".card__header h2");
    if (heading) heading.textContent = text.title;
    setCardMessage(existing, text.loading);
    return existing;
  }

  const card = createCard();
  card.innerHTML = `
    <div class="card__inner">
      <div class="card__header">
        <h2></h2>
      </div>
      <div class="card__content">
        <p></p>
      </div>
    </div>
  `;
  card.querySelector("h2")!.textContent = text.title;
  card.querySelector(".card__content p")!.textContent = text.loading;
  activeCard.before(card);
  return card;
}

function setCardMessage(section: HTMLElement, message: string): void {
  const content = section.querySelector<HTMLElement>(".card__content");
  if (!content) return;
  content.replaceChildren();
  const paragraph = document.createElement("p");
  paragraph.textContent = message;
  content.appendChild(paragraph);
}

export function renderEmpty(section: HTMLElement): void {
  const text = getLocalizedText(getSelectedLocale());
  setCardMessage(section, text.empty);
}

export function renderError(section: HTMLElement): void {
  const text = getLocalizedText(getSelectedLocale());
  setCardMessage(section, text.error);
}

export function renderUpdates(
  section: HTMLElement,
  updates: ProceedingUpdate[]
): void {
  const content = section.querySelector<HTMLElement>(".card__content");
  if (!content) return;
  content.replaceChildren();
  const text = getLocalizedText(getSelectedLocale());
  const heading = section.querySelector<HTMLElement>(".card__header h2");
  if (heading) heading.textContent = text.title;

  for (const update of updates) {
    const item = document.createElement("div");
    item.className = "card card--border";
    item.innerHTML = `
      <div class="card__inner">
        <div class="card__content">
          <div class="row">
            <div class="col-lg-6"><h3></h3></div>
            <div class="col-lg-6"><p></p></div>
          </div>
          <div class="row">
            <div class="col-lg-6"><h3></h3></div>
            <div class="col-lg-6"><p></p></div>
          </div>
          <div class="row">
            <div class="col-lg-6"><h3></h3></div>
            <div class="col-lg-6"><p></p></div>
          </div>
        </div>
      </div>
    `;

    const values = item.querySelectorAll<HTMLParagraphElement>(".card__content .row p");
    const labels = item.querySelectorAll<HTMLElement>(".card__content .row h3");
    labels[0].textContent = text.caseNumber;
    labels[1].textContent = text.status;
    labels[2].textContent = text.lastUpdate;
    values[0].textContent = update.signature;
    values[1].textContent =
      `${statusLabel(update.status, undefined, getSelectedLocale())} [${update.status}]`;
    values[2].textContent = formatUpdateDate(update.editDate);
    content.appendChild(item);
  }
}
