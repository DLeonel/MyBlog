/** Interações exclusivas da página de artigos. */
export function initArticlesPage() {
  const categoryNav = document.querySelector("#article-category-nav");
  const articleListing = document.querySelector("#article-listing");
  const articleReader = document.querySelector("#article-reader");
  const backButton = document.querySelector("#article-back-button");
  const logo = document.querySelector("#site-logo");
  const headerActions = document.querySelector("#header-actions");

  if (!categoryNav || !articleListing || !articleReader) return;

  const templates = [...articleReader.querySelectorAll("[data-template]")];
  const cards = [...articleListing.querySelectorAll("[data-article-card]")];
  let activeCard = null;
  let activeTemplate = null;

  const setTemplate = (templateId) => {
    const selected = templates.find((template) => template.dataset.template === templateId)
      || templates.find((template) => template.dataset.template === "2");

    templates.forEach((template) => {
      const isSelected = template === selected;
      template.classList.toggle("is-hidden", !isSelected);
      template.setAttribute("aria-hidden", String(!isSelected));
    });

    activeTemplate = selected;
    articleReader.dataset.activeTemplate = selected?.dataset.template || "2";
    return selected;
  };

  const updateText = (root, selector, value) => {
    const element = root?.querySelector(selector);
    if (element && value) element.textContent = value;
  };

  const updateCover = (root, selector, card) => {
    const image = root?.querySelector(`:is(${selector}) img`);
    const cardImage = card?.querySelector("img");
    if (!image || !cardImage) return;
    image.src = cardImage.getAttribute("src") || image.src;
    image.alt = cardImage.alt || `Imagem de capa: ${card.dataset.articleTitle || "artigo"}`;
  };

  const updateGallery = (root) => {
    const gallery = root?.querySelector("#gallery-media");
    if (!gallery) return;
    const images = [...gallery.querySelectorAll("img")];
    const previous = root.querySelector("#gallery-previous");
    const next = root.querySelector("#gallery-next");
    const current = root.querySelector("#gallery-current");
    const total = root.querySelector("#gallery-total");

    const getIndex = () => {
      if (!images.length) return 0;
      const first = images[0];
      const step = first.getBoundingClientRect().width + parseFloat(getComputedStyle(gallery).columnGap || "0");
      return step > 0 ? Math.max(0, Math.min(images.length - 1, Math.round(gallery.scrollLeft / step))) : 0;
    };

    const render = () => {
      const index = getIndex();
      if (current) current.textContent = String(index + 1).padStart(2, "0");
      if (total) total.textContent = String(images.length).padStart(2, "0");
      if (previous) previous.disabled = index === 0;
      if (next) next.disabled = index >= images.length - 1;
    };

    const move = (direction) => {
      const index = getIndex();
      const target = images[Math.max(0, Math.min(images.length - 1, index + direction))];
      target?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
      window.setTimeout(render, 350);
    };

    previous?.addEventListener("click", () => move(-1));
    next?.addEventListener("click", () => move(1));
    gallery.addEventListener("scroll", render, { passive: true });
    render();
  };

  const showListing = () => {
    articleListing.classList.remove("is-hidden");
    articleReader.classList.add("is-hidden");
    articleReader.setAttribute("aria-hidden", "true");
    logo?.classList.remove("is-hidden");
    headerActions?.classList.remove("is-hidden");
    backButton?.classList.add("is-hidden");
    document.body.classList.remove("article-is-open");
    document.title = "Artigos | Sleydex";
    if (activeCard?.isConnected) activeCard.focus();
    else articleListing.querySelector('[data-article-category]:not(.is-hidden) [data-article-card]')?.focus();
  };

  const showReader = (card) => {
    if (!card) return;
    const cardPanel = card.closest("[data-article-category]");
    const cardTab = cardPanel
      ? categoryNav.querySelector(`[data-category-target="${cardPanel.id}"]`)
      : null;
    if (cardTab) selectCategory(cardTab);
    activeCard = card;
    const template = setTemplate(card.dataset.articleTemplate || "2");
    const title = card.dataset.articleTitle || card.querySelector("h3")?.textContent.trim() || "Artigo";
    const summary = card.dataset.articleSummary || card.querySelector("p")?.textContent.trim() || "";
    const articleId = card.dataset.articleId || card.id;

    updateText(template, "#article-title, #title, #learning-title", title);
    updateText(template, "#article-introduction, #story-introduction, #learning-introduction", summary);
    updateCover(template, "#article-cover, #learning-cover", card);
    if (template?.querySelector("#gallery-media")) {
      const galleryImages = template.querySelectorAll("#gallery-media img");
      const cardImage = card.querySelector("img");
      galleryImages.forEach((image) => {
        if (cardImage?.getAttribute("src")) image.src = cardImage.getAttribute("src");
      });
    }

    articleReader.dataset.activeArticle = articleId;
    articleListing.classList.add("is-hidden");
    articleReader.classList.remove("is-hidden");
    articleReader.setAttribute("aria-hidden", "false");
    logo?.classList.add("is-hidden");
    headerActions?.classList.add("is-hidden");
    backButton?.classList.remove("is-hidden");
    document.body.classList.add("article-is-open");
    document.title = `${title} | Sleydex`;
    articleReader.scrollIntoView({ behavior: "smooth", block: "start" });
    articleReader.focus({ preventScroll: true });
  };

  const selectCategory = (control, moveFocus = false) => {
    const targetId = control.dataset.categoryTarget;
    const targetPanel = document.getElementById(targetId);
    if (!targetPanel) return;

    categoryNav.querySelectorAll('[role="tab"]').forEach((tab) => {
      const selected = tab === control;
      tab.classList.toggle("is-selected", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.setAttribute("tabindex", selected ? "0" : "-1");
    });

    articleListing.querySelectorAll("[data-article-category]").forEach((panel) => {
      const selected = panel === targetPanel;
      panel.classList.toggle("is-hidden", !selected);
      panel.setAttribute("aria-hidden", String(!selected));
    });

    if (moveFocus) targetPanel.querySelector("[data-article-card]")?.focus();
  };

  categoryNav.addEventListener("click", (event) => {
    const control = event.target.closest('[role="tab"][data-category-target]');
    if (control) selectCategory(control);
  });

  categoryNav.addEventListener("keydown", (event) => {
    const tabs = [...categoryNav.querySelectorAll('[role="tab"]')];
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex < 0) return;

    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    tabs[nextIndex].focus();
    selectCategory(tabs[nextIndex]);
  });

  articleListing.addEventListener("click", (event) => {
    const card = event.target.closest("[data-article-card]");
    if (card) showReader(card);
  });

  articleListing.addEventListener("keydown", (event) => {
    const card = event.target.closest("[data-article-card]");
    if (!card || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    showReader(card);
  });

  articleReader.addEventListener("click", (event) => {
    const relatedLink = event.target.closest("[data-open-article]");
    if (relatedLink) {
      event.preventDefault();
      const relatedId = relatedLink.dataset.relatedArticle;
      const relatedCard = relatedId ? document.getElementById(relatedId) : null;
      if (relatedCard?.matches("[data-article-card]")) showReader(relatedCard);
      return;
    }

    const topicControl = event.target.closest("[data-topic-target]");
    if (topicControl) {
      const topic = document.getElementById(topicControl.dataset.topicTarget);
      topic?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  articleReader.querySelectorAll('a[href^="#learning-topic-"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  backButton?.addEventListener("click", showListing);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !articleReader.classList.contains("is-hidden")) showListing();
  });

  updateGallery(articleReader.querySelector('[data-template="1"]'));
  selectCategory(categoryNav.querySelector('[role="tab"][aria-selected="true"]') || categoryNav.querySelector('[role="tab"]'));
}
