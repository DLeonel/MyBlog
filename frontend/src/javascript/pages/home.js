/** Interações exclusivas da página inicial. */
import articleCatalog from "../../data/articles/index.js";

export function initHomePage() {
  const storiesList = document.querySelector("#stories-list");
  const overlay = document.querySelector("#story-overlay");
  const main = document.querySelector("#main-content");
  const header = document.querySelector("#site-header");
  const footer = document.querySelector("#site-footer");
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
  const mediaFrame = document.querySelector("#story-media-frame");
  const profileNameText = document.querySelector(".profile-name-text");
  const profileCursor = document.querySelector(".profile-cursor");
  const roleList = document.querySelector(".profile-roles");
  const profileDescription = document.querySelector("#profile-description");
  const roleAnnouncement = document.querySelector("#profile-role-announcement");
  const motionToggle = document.querySelector("#profile-motion-toggle");

  if (
    !storiesList || !overlay || !viewer || !viewerImage || !viewerVideo ||
    !viewerText || !viewerTitle || !viewerDescription || !viewerPosition ||
    !thumbnails || !previousButton || !nextButton || !mediaFrame
  ) return;

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const profileTimers = new Set();
  const statisticsFrames = new Set();
  let profileStopped = false;
  const profileRoles = roleList ? Array.from(roleList.querySelectorAll("li")) : [];
  const fullName = profileNameText?.textContent || "";
  const summaryDescription = profileDescription?.textContent.trim() || "";

  const delay = (duration) => new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      profileTimers.delete(timer);
      resolve();
    }, duration);
    profileTimers.add(timer);
  });

  const finishProfilePresentation = () => {
    if (roleList) {
      roleList.removeAttribute("data-presentation");
      profileRoles.forEach((role) => {
        role.classList.remove("is-current");
        role.removeAttribute("aria-hidden");
      });
    }
    if (profileDescription) profileDescription.textContent = summaryDescription;
    if (roleAnnouncement) roleAnnouncement.textContent = "";
    profileCursor?.classList.remove("is-blinking");
    if (motionToggle) motionToggle.hidden = true;
  };

  const stopProfilePresentation = () => {
    profileStopped = true;
    profileTimers.forEach((timer) => window.clearTimeout(timer));
    profileTimers.clear();
    if (profileNameText) profileNameText.textContent = fullName;
    finishProfilePresentation();
  };

  const typeText = async (element, text, interval) => {
    element.textContent = "";
    for (let index = 0; index < text.length && !profileStopped; index += 1) {
      element.textContent = text.slice(0, index + 1);
      await delay(interval);
    }
  };

  const eraseText = async (element, interval) => {
    while (element.textContent.length && !profileStopped) {
      element.textContent = element.textContent.slice(0, -1);
      await delay(interval);
    }
  };

  const presentRoles = async () => {
    if (!roleList || !profileDescription || profileRoles.length !== 3 || motionQuery.matches) {
      finishProfilePresentation();
      return;
    }

    roleList.dataset.presentation = "single";
    if (motionToggle) motionToggle.hidden = false;

    for (let index = 0; index < profileRoles.length && !profileStopped; index += 1) {
      const startedAt = performance.now();
      const activeRole = profileRoles[index];
      profileRoles.forEach((role, roleIndex) => {
        role.classList.toggle("is-current", roleIndex === index);
        role.setAttribute("aria-hidden", String(roleIndex !== index));
      });
      await typeText(profileDescription, activeRole.dataset.roleDescription || "", 22);
      if (profileStopped) return;
      if (roleAnnouncement) {
        const label = activeRole.querySelector(".profile-role-label")?.textContent.trim() || "";
        roleAnnouncement.textContent = `${label}. ${activeRole.dataset.roleDescription || ""}`;
      }
      await delay(Math.max(0, 4800 - (performance.now() - startedAt)));
      await eraseText(profileDescription, 22);
      if (profileStopped) return;
      await delay(Math.max(0, 7000 - (performance.now() - startedAt)));
    }

    if (!profileStopped) finishProfilePresentation();
  };

  const typeProfileName = async () => {
    if (!profileNameText || !profileCursor || motionQuery.matches) {
      finishProfilePresentation();
      return;
    }

    profileNameText.textContent = "";
    profileCursor.classList.add("is-blinking");
    if (motionToggle) motionToggle.hidden = false;
    for (let index = 0; index < fullName.length && !profileStopped; index += 1) {
      profileNameText.textContent = fullName.slice(0, index + 1);
      await delay(65);
    }
    if (!profileStopped) {
      profileCursor.classList.remove("is-blinking");
    }
  };

  const statisticElements = Array.from(document.querySelectorAll("[data-stat-count]"));
  const renderStatistic = (element) => {
    const target = element.dataset.adminField === "articles-count"
      ? articleCatalog.length
      : Number(element.dataset.statCount);
    const item = element.closest(".statistic-item");
    if (!Number.isSafeInteger(target) || target < 0) {
      console.error("Valor de estatística inválido:", element.dataset.statCount);
      return;
    }
    item?.classList.add("is-counted");

    if (target === 0) {
      const icon = document.createElement("i");
      icon.className = "bi bi-hourglass-split statistic-preparing-icon";
      icon.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.className = "visually-hidden";
      label.textContent = "Em preparação";
      element.replaceChildren(icon, label);
      element.setAttribute("aria-label", "Em preparação");
      return;
    }

    const renderValue = (value) => {
      element.textContent = new Intl.NumberFormat("pt-PT").format(value);
    };
    if (motionQuery.matches) {
      renderValue(target);
      return;
    }

    const start = performance.now();
    const animateCount = (now) => {
      const progress = Math.min((now - start) / 850, 1);
      renderValue(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) {
        const frame = window.requestAnimationFrame(animateCount);
        statisticsFrames.add(frame);
      } else {
        statisticsFrames.clear();
      }
    };
    const frame = window.requestAnimationFrame(animateCount);
    statisticsFrames.add(frame);
  };

  const pendingStatistics = statisticElements.filter((element) => Number(element.dataset.statCount) > 0);
  statisticElements
    .filter((element) => Number(element.dataset.statCount) === 0)
    .forEach(renderStatistic);

  let statisticsObserver;
  if (pendingStatistics.length && "IntersectionObserver" in window) {
    statisticsObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        statisticsObserver.unobserve(entry.target);
        renderStatistic(entry.target);
      });
    }, { threshold: 0.35 });
    pendingStatistics.forEach((element) => statisticsObserver.observe(element));
  } else {
    pendingStatistics.forEach(renderStatistic);
  }

  motionToggle?.addEventListener("click", stopProfilePresentation);
  if (!motionQuery.matches && roleList && profileRoles.length === 3) {
    roleList.dataset.presentation = "single";
    profileRoles.forEach((role, index) => {
      role.classList.toggle("is-current", index === 0);
      role.setAttribute("aria-hidden", String(index !== 0));
    });
  }
  void presentRoles();
  void typeProfileName();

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
      preview.setAttribute("aria-hidden", "true");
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
    mediaFrame.setAttribute("aria-label", item.title
      ? `${item.title}. Toca no lado esquerdo para recuar ou no direito para avançar.`
      : "Conteúdo da história selecionada. Toca para avançar ou recuar.");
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
    footer?.classList.remove("is-hidden");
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
    footer?.classList.add("is-hidden");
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
  let pointerStart = null;

  const handlePointerDown = (event) => {
    if (
      window.matchMedia("(min-width: 925px)").matches ||
      !(event.target instanceof Element) ||
      !mediaFrame.contains(event.target) ||
      event.target.closest("button")
    ) return;
    pointerStart = { x: event.clientX, y: event.clientY, type: event.pointerType };
  };

  const handlePointerUp = (event) => {
    if (!pointerStart || !(event.target instanceof Element) || !mediaFrame.contains(event.target)) {
      pointerStart = null;
      return;
    }

    const start = pointerStart;
    pointerStart = null;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) handleNext();
      else handlePrevious();
      return;
    }

    if (start.type !== "touch" || Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) return;
    if (viewerVideo.hidden) {
      if (start.x < mediaFrame.getBoundingClientRect().left + mediaFrame.clientWidth / 2) {
        handlePrevious();
      } else {
        handleNext();
      }
    }
  };
  const handlePointerCancel = () => { pointerStart = null; };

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
      const focusableElements = Array.from(viewer.querySelectorAll(
        "button:not([disabled]), [tabindex='0'], video[controls]"
      )).filter((element) => element.getClientRects().length > 0);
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
  mediaFrame.addEventListener("pointerdown", handlePointerDown);
  mediaFrame.addEventListener("pointerup", handlePointerUp);
  mediaFrame.addEventListener("pointercancel", handlePointerCancel);
  document.addEventListener("keydown", handleKeydown);

  return () => {
    profileStopped = true;
    profileTimers.forEach((timer) => window.clearTimeout(timer));
    profileTimers.clear();
    statisticsObserver?.disconnect();
    statisticsFrames.forEach((frame) => window.cancelAnimationFrame(frame));
    statisticsFrames.clear();
    motionToggle?.removeEventListener("click", stopProfilePresentation);
    if (!viewer.classList.contains("is-hidden")) closeStory(false);
    storiesList.removeEventListener("click", handleStoriesClick);
    viewer.removeEventListener("click", handleViewerClick);
    overlay.removeEventListener("click", closeStory);
    closeButton?.removeEventListener("click", closeStory);
    previousButton.removeEventListener("click", handlePrevious);
    nextButton.removeEventListener("click", handleNext);
    mediaFrame.removeEventListener("pointerdown", handlePointerDown);
    mediaFrame.removeEventListener("pointerup", handlePointerUp);
    mediaFrame.removeEventListener("pointercancel", handlePointerCancel);
    document.removeEventListener("keydown", handleKeydown);
  };
}
