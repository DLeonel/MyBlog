/** Interações exclusivas da página de recolha de feedbacks. */
export function initFeedbacksPage() {
  const grid = document.querySelector("#feedbacks-grid");
  const cards = [...document.querySelectorAll("[data-feedback-card]")];
  const filters = [...document.querySelectorAll("[data-feedback-filter]")];
  const count = document.querySelector("#feedbacks-campaign-count");
  const emptyState = document.querySelector("#feedbacks-empty-state");
  const dialog = document.querySelector("#feedback-dialog");
  const backdrop = document.querySelector("#feedback-dialog-backdrop");
  const closeButton = document.querySelector("#feedback-dialog-close");
  const dialogTitle = document.querySelector("#feedback-dialog-title");
  const dialogDescription = document.querySelector("#feedback-dialog-description");
  const frame = document.querySelector("#feedback-form-frame");
  const placeholder = document.querySelector("#feedback-form-placeholder");
  const externalLink = document.querySelector("#feedback-external-link");

  if (!grid || !dialog || !backdrop || cards.length === 0) return;

  let lastFocusedElement = null;

  const isGoogleFormsUrl = (value) => {
    if (!value) return false;
    try {
      const url = new URL(value, window.location.href);
      return url.protocol === "https:" && url.hostname === "docs.google.com" && url.pathname.includes("/forms/");
    } catch {
      return false;
    }
  };

  const updateCount = (visible) => {
    if (count) count.textContent = `${String(visible).padStart(2, "0")} ${visible === 1 ? "iniciativa" : "iniciativas"}`;
    if (emptyState) emptyState.classList.toggle("is-hidden", visible !== 0);
  };

  const filterCards = (type) => {
    let visible = 0;
    cards.forEach((card) => {
      const matches = type === "all" || card.dataset.feedbackType === type;
      card.classList.toggle("is-filtered-out", !matches);
      if (matches) visible += 1;
    });

    filters.forEach((button) => {
      const active = button.dataset.feedbackFilter === type;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    updateCount(visible);
  };

  const closeDialog = () => {
    dialog.classList.add("is-hidden");
    backdrop.classList.add("is-hidden");
    dialog.setAttribute("aria-hidden", "true");
    document.body.classList.remove("feedback-dialog-open");
    document.body.style.overflow = "";
    frame.removeAttribute("src");
    frame.classList.add("is-hidden");
    placeholder.classList.remove("is-hidden");
    externalLink.classList.add("is-hidden");
    externalLink.removeAttribute("href");
    lastFocusedElement?.focus();
  };

  const openDialog = (card, trigger) => {
    if (!card) return;
    lastFocusedElement = trigger;
    dialogTitle.textContent = card.querySelector("[data-admin-field$='.title']")?.textContent.trim() || card.querySelector("h3")?.textContent.trim() || "Participar";
    dialogDescription.textContent = card.querySelector("[data-admin-field$='.description']")?.textContent.trim() || "Consulta os detalhes desta iniciativa.";

    const embedUrl = card.dataset.feedbackEmbedUrl?.trim() || "";
    const formUrl = card.dataset.feedbackFormUrl?.trim() || "";
    const hasEmbed = isGoogleFormsUrl(embedUrl);
    const hasExternalForm = isGoogleFormsUrl(formUrl);
    if (embedUrl && !hasEmbed) {
      console.error(`URL de incorporação inválido para o formulário "${card.dataset.feedbackId}".`);
    }
    if (formUrl && !hasExternalForm) {
      console.error(`URL pública inválida para o formulário "${card.dataset.feedbackId}".`);
    }

    if (hasEmbed) {
      const url = new URL(embedUrl);
      url.searchParams.set("embedded", "true");
      frame.src = url.toString();
      frame.classList.remove("is-hidden");
      placeholder.classList.add("is-hidden");
    } else {
      frame.removeAttribute("src");
      frame.classList.add("is-hidden");
      placeholder.classList.remove("is-hidden");
    }

    if (hasExternalForm) {
      externalLink.href = formUrl;
      externalLink.classList.remove("is-hidden");
    } else {
      externalLink.classList.add("is-hidden");
      externalLink.removeAttribute("href");
    }

    dialog.classList.remove("is-hidden");
    backdrop.classList.remove("is-hidden");
    dialog.setAttribute("aria-hidden", "false");
    document.body.classList.add("feedback-dialog-open");
    document.body.style.overflow = "hidden";
    closeButton?.focus();
  };

  filters.forEach((button) => {
    button.addEventListener("click", () => filterCards(button.dataset.feedbackFilter || "all"));
  });

  grid.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-feedback-open]");
    if (!trigger) return;
    const card = cards.find((item) => item.dataset.feedbackId === trigger.dataset.feedbackOpen);
    openDialog(card, trigger);
  });

  backdrop.addEventListener("click", closeDialog);
  dialog.querySelectorAll("[data-feedback-close]").forEach((element) => element.addEventListener("click", closeDialog));

  dialog.addEventListener("keydown", (event) => {
    if (dialog.classList.contains("is-hidden")) return;
    if (event.key === "Escape") {
      closeDialog();
      return;
    }
    if (event.key === "Tab") {
      const focusable = [...dialog.querySelectorAll('a[href]:not(.is-hidden), button:not([disabled]), iframe:not(.is-hidden)')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  filterCards("all");
}
