/** Interações exclusivas da página inicial. */
export function initHomePage() {
  const storiesList = document.querySelector("#stories-list");
  const overlay = document.querySelector("#story-overlay");
  const main = document.querySelector("#main-content");
  const header = document.querySelector("#site-header");
  const viewer = document.querySelector("#story-viewer");
  const viewerImage = document.querySelector("#story-image");
  const viewerVideo = document.querySelector("#story-video");
  const viewerText = document.querySelector("#story-text");
  const viewerTitle = document.querySelector("#story-title");
  const viewerDescription = document.querySelector("#story-description");
  const viewerPosition = document.querySelector("#story-position");
  const thumbnails = document.querySelector("#story-thumbnails");
  const previousButton = document.querySelector("#story-previous");
  const nextButton = document.querySelector("#story-next");
  const closeButton = document.querySelector("#story-close");

  if (
    !storiesList || !overlay || !viewer || !viewerImage || !viewerVideo ||
    !viewerText || !viewerTitle || !viewerDescription || !viewerPosition ||
    !thumbnails || !previousButton || !nextButton
  ) return;

  const maxStoriesPerCollection = 7;
  let activeItems = [];
  let activeIndex = 0;
  let returnFocusElement = null;
  let previousBodyOverflow = "";

  const createItems = (card) => {
    const template = card.querySelector(".story-collection");
    const entries = template
      ? Array.from(template.content.querySelectorAll("[data-story-item]"))
      : [];

    if (entries.length > maxStoriesPerCollection) {
      console.error(`A coleção ${card.dataset.storyId || ""} excede o limite de sete histórias.`);
    }

    const items = entries.slice(0, maxStoriesPerCollection).map((entry) => ({
      type: entry.dataset.storyType,
      src: entry.dataset.storySrc || "",
      title: entry.dataset.storyTitle || "",
      alt: entry.dataset.storyAlt || "",
      description: entry.dataset.storyDescription || ""
    })).filter((item) => {
      const isValid = ["image", "video", "text"].includes(item.type) &&
        (item.type === "text" ? Boolean(item.description) : Boolean(item.src));
      if (!isValid) console.error("Item de história inválido:", item);
      return isValid;
    });

    if (items.length) return items;

    const image = card.querySelector(".story-trigger img[data-story-image]");
    if (!image) return [];

    return [{
      type: "image",
      src: image.currentSrc || image.src,
      title: card.querySelector(".story-media figcaption")?.textContent.trim() || image.alt,
      alt: image.alt || "Imagem da história selecionada",
      description: ""
    }];
  };

  const renderThumbnails = () => {
    thumbnails.replaceChildren();

    activeItems.forEach((item, index) => {
      const listItem = document.createElement("li");
      const button = document.createElement("button");
      const preview = document.createElement("span");
      const label = document.createElement("span");

      button.type = "button";
      button.className = "story-thumbnail";
      button.dataset.storyIndex = String(index);
      button.setAttribute("aria-label", `Abrir história ${index + 1}: ${item.title}`);

      preview.className = "story-thumbnail-preview";
      if (item.type === "image") {
        const image = document.createElement("img");
        image.src = item.src;
        image.alt = "";
        preview.append(image);
      } else {
        const icon = document.createElement("i");
        icon.className = item.type === "video" ? "bi bi-play-circle" : "bi bi-text-left";
        icon.setAttribute("aria-hidden", "true");
        preview.append(icon);
      }

      label.className = "story-thumbnail-title";
      label.textContent = item.title || `História ${index + 1}`;
      button.append(preview, label);
      listItem.append(button);
      thumbnails.append(listItem);
    });
  };

  const showStory = (index) => {
    if (index < 0 || index >= activeItems.length) return;

    activeIndex = index;
    const item = activeItems[index];
    viewerVideo.pause();
    viewerImage.hidden = item.type !== "image";
    viewerVideo.hidden = item.type !== "video";
    viewerText.hidden = item.type !== "text";

    if (item.type === "image") {
      viewerImage.src = item.src;
      viewerImage.alt = item.alt || item.title;
    } else {
      viewerImage.removeAttribute("src");
      viewerImage.alt = "";
    }

    if (item.type === "video") {
      viewerVideo.src = item.src;
      viewerVideo.load();
    } else {
      viewerVideo.removeAttribute("src");
      viewerVideo.load();
    }

    viewerText.textContent = item.type === "text" ? item.description : "";
    viewerTitle.textContent = item.title || `História ${index + 1}`;
    viewerDescription.textContent = item.description;
    viewerDescription.hidden = !item.description || item.type === "text";
    viewerPosition.textContent = `História ${index + 1} de ${activeItems.length}`;
    previousButton.disabled = index === 0;
    nextButton.disabled = index === activeItems.length - 1;

    thumbnails.querySelectorAll(".story-thumbnail").forEach((button, buttonIndex) => {
      if (buttonIndex === index) {
        button.setAttribute("aria-current", "true");
      } else {
        button.removeAttribute("aria-current");
      }
    });
  };

  const closeStory = (restoreFocus = true) => {
    viewer.classList.add("is-hidden");
    viewer.setAttribute("aria-hidden", "true");
    overlay.classList.add("is-hidden");
    overlay.setAttribute("aria-hidden", "true");
    main?.classList.remove("story-is-open");
    header?.classList.remove("is-hidden");
    document.body.classList.remove("story-is-open");
    document.body.style.overflow = previousBodyOverflow;
    storiesList.querySelector("[aria-current='true']")?.removeAttribute("aria-current");
    viewerImage.removeAttribute("src");
    viewerVideo.pause();
    viewerVideo.removeAttribute("src");
    viewerVideo.load();
    thumbnails.replaceChildren();
    activeItems = [];

    if (restoreFocus) returnFocusElement?.focus();
    returnFocusElement = null;
  };

  const openStory = (card, trigger) => {
    activeItems = createItems(card);
    if (!activeItems.length) return;

    activeItems = activeItems.slice(0, maxStoriesPerCollection);
    activeIndex = 0;
    returnFocusElement = trigger;
    previousBodyOverflow = document.body.style.overflow;
    storiesList.querySelector("[aria-current='true']")?.removeAttribute("aria-current");
    trigger.setAttribute("aria-current", "true");
    renderThumbnails();
    showStory(activeIndex);
    viewer.classList.remove("is-hidden");
    viewer.setAttribute("aria-hidden", "false");
    overlay.classList.remove("is-hidden");
    overlay.setAttribute("aria-hidden", "false");
    main?.classList.add("story-is-open");
    header?.classList.add("is-hidden");
    document.body.classList.add("story-is-open");
    document.body.style.overflow = "hidden";
    closeButton?.focus();
  };

  const handleStoriesClick = (event) => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest(".story-trigger");
    const card = trigger?.closest(".story-card");
    if (trigger && card) openStory(card, trigger);
  };

  const handleViewerClick = (event) => {
    if (!(event.target instanceof Element)) return;
    const thumbnail = event.target.closest(".story-thumbnail");
    if (thumbnail) {
      showStory(Number(thumbnail.dataset.storyIndex));
    }
  };

  const handlePrevious = () => showStory(activeIndex - 1);
  const handleNext = () => showStory(activeIndex + 1);

  const handleKeydown = (event) => {
    if (viewer.classList.contains("is-hidden")) return;

    if (event.key === "Escape") {
      closeStory();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      showStory(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showStory(activeIndex + 1);
    } else if (event.key === "Tab") {
      const focusableElements = Array.from(
        viewer.querySelectorAll("button:not([disabled])")
      );
      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  };

  storiesList.addEventListener("click", handleStoriesClick);
  viewer.addEventListener("click", handleViewerClick);
  overlay.addEventListener("click", closeStory);
  closeButton?.addEventListener("click", closeStory);
  previousButton.addEventListener("click", handlePrevious);
  nextButton.addEventListener("click", handleNext);
  document.addEventListener("keydown", handleKeydown);

  return () => {
    if (!viewer.classList.contains("is-hidden")) closeStory(false);
    storiesList.removeEventListener("click", handleStoriesClick);
    viewer.removeEventListener("click", handleViewerClick);
    overlay.removeEventListener("click", closeStory);
    closeButton?.removeEventListener("click", closeStory);
    previousButton.removeEventListener("click", handlePrevious);
    nextButton.removeEventListener("click", handleNext);
    document.removeEventListener("keydown", handleKeydown);
  };
}
