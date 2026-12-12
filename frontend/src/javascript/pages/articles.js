/** Interações exclusivas da página de artigos. */
import articleCatalog from "../../data/articles/index.js";

export function initArticlesPage({ refreshCategoryOnly = false } = {}) {
  const categoryNav = document.querySelector("#article-category-nav");
  const articleListing = document.querySelector("#article-listing");
  const articleViewToggle = document.querySelector("#article-view-toggle");
  const articleReader = document.querySelector("#article-reader");
  const backButton = document.querySelector("#article-back-button");
  const readerToolbar = document.querySelector("#article-reader-toolbar");
  const actionsTrigger = document.querySelector("#article-actions-trigger");
  const actionsPanel = document.querySelector("#article-reader-actions");
  const actionStatus = document.querySelector("#article-action-status");
  const socialShareStatus = document.querySelector("#article-social-share-status");
  const shareFallback = document.querySelector("#article-share-fallback");
  const shareUrlInput = document.querySelector("#article-share-url");
  const relatedArticles = document.querySelector("#related-articles");
  const relatedEmptyState = document.querySelector(".article-related-empty");
  const logo = document.querySelector("#site-logo");
  const headerActions = document.querySelector("#header-actions");
  const headerNavigation = document.querySelector("#site-header .nav-destop");

  if (!categoryNav || !articleListing || !articleReader) return;

  const createArticleCard = (article, panelId) => {
    const card = document.createElement("div");
    card.id = `article-${article.id}-${panelId.slice("section-".length)}`;
    card.dataset.articleCard = "";
    card.dataset.articleId = article.id;
    card.dataset.articleTemplate = article.template;
    card.dataset.articleTitle = article.title;
    card.dataset.articleSummary = article.summary;
    card.setAttribute("aria-label", `Ler artigo: ${article.title}`);
    card.setAttribute("role", "button");
    card.tabIndex = 0;

    const articleElement = document.createElement("article");
    const figure = document.createElement("figure");
    const image = document.createElement("img");
    image.src = article.cover;
    image.alt = article.coverAlt;
    image.loading = "lazy";
    image.decoding = "async";
    figure.append(image);

    const titleContainer = document.createElement("div");
    titleContainer.className = "container-title";
    const heading = document.createElement("h3");
    heading.textContent = article.title;
    titleContainer.append(heading);

    const summary = document.createElement("p");
    summary.textContent = article.summary;

    const tags = document.createElement("div");
    tags.className = "article-tags";
    tags.setAttribute("role", "group");
    tags.setAttribute("aria-label", "Temas do artigo");
    article.tags.forEach((tag) => {
      const tagElement = document.createElement("span");
      tagElement.textContent = tag;
      tags.append(tagElement);
    });

    articleElement.append(figure, titleContainer, summary, tags);
    card.append(articleElement);
    return card;
  };

  const populateArticleCatalog = () => {
    articleListing.querySelectorAll("[data-article-category]").forEach((panel) => {
      const articles = articleCatalog.filter((article) => (
        panel.id === "section-all" || article.category === panel.id.slice("section-".length)
      ));
      let cardList = panel.querySelector(".box-articles");

      if (!cardList) {
        cardList = document.createElement("div");
        cardList.className = "box-articles";
        panel.insertBefore(cardList, panel.querySelector(".article-empty-state"));
      }

      cardList.replaceChildren(...articles.map((article) => createArticleCard(article, panel.id)));
      const emptyState = panel.querySelector(".article-empty-state");
      if (emptyState) {
        const hasArticles = articles.length > 0;
        emptyState.hidden = hasArticles;
        emptyState.setAttribute("aria-hidden", String(hasArticles));
      }
    });
  };

  populateArticleCatalog();
  const templates = [...articleReader.querySelectorAll("[data-template]")];
  const cards = [...articleListing.querySelectorAll("[data-article-card]")];
  if (articleViewToggle) articleViewToggle.hidden = cards.length === 0;
  let activeCard = null;
  let activeTemplate = null;
  let transitionTimeout = 0;
  let relatedContentObserver;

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

  const setArticleView = (view) => {
    if (view !== "cards" && view !== "list") return;
    articleListing.classList.toggle("is-list-view", view === "list");
    articleViewToggle?.querySelectorAll("[data-article-view]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.articleView === view));
    });
  };

  const articleUrl = (card = activeCard) => {
    const url = new URL(window.location.href);
    const panel = card?.closest("[data-article-category]");
    if (panel?.id.startsWith("section-")) {
      url.searchParams.set("category", panel.id.slice("section-".length));
    }
    if (card?.id) url.hash = card.id;
    return url;
  };

  const setArticleLocation = (card) => {
    const url = articleUrl(card);
    window.history.replaceState(window.history.state, "", url);
  };

  const closeActionsPanel = (returnFocus = false) => {
    if (!actionsPanel || !actionsTrigger) return;
    actionsPanel.hidden = true;
    actionsTrigger.setAttribute("aria-expanded", "false");
    if (returnFocus) actionsTrigger.focus();
  };

  const setActionStatus = (message) => {
    if (actionStatus) actionStatus.textContent = message;
  };

  const prepareArticleShare = () => {
    const url = articleUrl();
    if (shareUrlInput) shareUrlInput.value = url.href;
    if (shareFallback) shareFallback.hidden = true;
    setActionStatus("");
    return {
      title: activeTemplate?.querySelector("h1")?.textContent.trim() || "Artigo Sleydex",
      url
    };
  };

  const copyArticleLink = async () => {
    const { url } = prepareArticleShare();
    if (!navigator.clipboard?.writeText) {
      if (shareFallback) shareFallback.hidden = false;
      shareUrlInput?.focus();
      shareUrlInput?.select();
      setActionStatus("A cópia automática não está disponível. Copia a ligação no campo.");
      return;
    }

    try {
      await navigator.clipboard.writeText(url.href);
      setActionStatus("Ligação copiada.");
      return true;
    } catch (error) {
      if (shareFallback) shareFallback.hidden = false;
      shareUrlInput?.focus();
      shareUrlInput?.select();
      setActionStatus("Não foi possível copiar automaticamente. Copia a ligação no campo.");
      return false;
    }
  };

  const setSocialShareStatus = (message) => {
    if (socialShareStatus) socialShareStatus.textContent = message;
  };

  const shareArticleToNetwork = async (network) => {
    const { title, url } = prepareArticleShare();
    const text = `Lê este artigo no Sleydex: ${title}`;

    if (network === "instagram") {
      if (navigator.share) {
        try {
          await navigator.share({ title, text, url: url.href });
          setSocialShareStatus("Partilha concluída.");
          return;
        } catch (error) {
          if (error?.name === "AbortError") return;
        }
      }

      const copied = await copyArticleLink();
      setSocialShareStatus(copied
        ? "Ligação copiada. Cola-a na publicação do Instagram."
        : "Copia a ligação do campo de partilha e cola-a no Instagram.");
      return;
    }

    const shareUrl = network === "threads"
      ? new URL("https://www.threads.net/intent/post")
      : new URL("https://www.facebook.com/sharer/sharer.php");
    if (network === "threads") shareUrl.searchParams.set("text", `${text} ${url.href}`);
    else {
      shareUrl.searchParams.set("u", url.href);
      shareUrl.searchParams.set("quote", text);
    }

    window.open(shareUrl.href, "_blank", "noopener,noreferrer");
    setSocialShareStatus(`A abrir a partilha no ${network === "threads" ? "Threads" : "Facebook"}.`);
  };

  const shareArticle = async () => {
    const { title, url } = prepareArticleShare();
    const shareData = {
      title,
      text: `Lê este artigo no Sleydex: ${title}`,
      url: url.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        setActionStatus("Artigo partilhado.");
      } catch (error) {
        if (error?.name === "AbortError") return;
        if (shareFallback) shareFallback.hidden = false;
        shareUrlInput?.focus();
        shareUrlInput?.select();
        setActionStatus("A partilha não foi concluída. Copia a ligação no campo.");
      }
      return;
    }

    await copyArticleLink();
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

  const createEditorialBlock = (block) => {
    const text = block.text || "";
    const make = (tag, className, content = text) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (content) node.textContent = content;
      return node;
    };
    switch (block.type) {
      case "paragraph": return make("p", block.variant === "lead" ? "ed-paragraph ed-lead" : "ed-paragraph");
      case "heading": return make("h3", "ed-heading");
      case "subheading": return make("h4", "ed-subheading");
      case "quote": {
        const quote = document.createElement("blockquote");
        quote.className = "ed-quote";
        quote.append(make("p", "", text));
        if (block.author || block.source) quote.append(make("cite", "", [block.author, block.source].filter(Boolean).join(" · ")));
        return quote;
      }
      case "tip":
      case "note":
      case "warning": {
        const box = document.createElement("aside");
        box.className = `ed-callout ed-callout--${block.type}`;
        if (block.title) box.append(make("h4", "ed-callout-title", block.title));
        box.append(make("p", "", text));
        return box;
      }
      case "list": {
        const list = document.createElement(block.ordered ? "ol" : "ul");
        list.className = `ed-list${block.variant === "check" ? " ed-list--check" : ""}`;
        (block.items || []).forEach((item) => list.append(make("li", "", item)));
        return list;
      }
      case "image": {
        const figure = document.createElement("figure");
        const align = ["left", "right", "center", "wide", "narrow"].includes(block.align) ? block.align : "center";
        figure.className = `ed-figure ed-figure--${align}`;
        const image = document.createElement("img");
        image.src = block.src || "";
        image.alt = block.alt || "";
        image.loading = "lazy";
        image.decoding = "async";
        figure.append(image);
        if (block.caption) figure.append(make("figcaption", "ed-caption", block.caption));
        return figure;
      }
      case "reference": {
        const reference = make("aside", "ed-reference", "");
        if (block.label) reference.append(make("strong", "", block.label));
        const link = document.createElement("a");
        link.href = block.url || "#";
        link.textContent = block.text || block.url || "";
        if (/^https?:\/\//i.test(link.href)) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        reference.append(link);
        return reference;
      }
      case "question": {
        const question = make("div", "ed-question", "");
        if (block.number) question.append(make("span", "ed-question-number", String(block.number).padStart(2, "0")));
        question.append(make("strong", "ed-question-title", text));
        return question;
      }
      case "answer": return make("p", "ed-answer");
      case "code": {
        const pre = make("pre", "ed-code", "");
        pre.append(make("code", "", text));
        return pre;
      }
      case "divider": {
        const divider = document.createElement("hr");
        divider.className = "ed-divider";
        return divider;
      }
      default: throw new Error(`Tipo de bloco de artigo não suportado: ${block.type}`);
    }
  };

  const createContentSection = (section, index, idPrefix) => {
    const sectionElement = document.createElement("section");
    sectionElement.className = "topico";
    sectionElement.id = `${idPrefix}-${index + 1}`;
    const heading = document.createElement("h2");
    heading.className = "subtitle ed-section-title";
    heading.textContent = section.title;
    sectionElement.append(heading);
    (section.blocks || []).forEach((block) => sectionElement.append(createEditorialBlock(block)));
    return sectionElement;
  };

  const renderArticleContent = (template, article) => {
    const isLearningTemplate = template?.dataset.template === "3";
    updateText(template, isLearningTemplate ? ".container-header .subtitle" : "#article-subtitle", article.subtitle);
    updateText(template, isLearningTemplate ? "#learning-reading-time" : "#article-reading-time", article.readingTime);
    updateText(template, isLearningTemplate ? "#learning-author" : "#article-author", article.author);

    if (isLearningTemplate) {
      const body = template.querySelector(".learning-body");
      body?.replaceChildren(...article.sections.map((section, index) => (
        createContentSection(section, index, "learning-topic")
      )));

      template.querySelectorAll(".learning-toc a").forEach((link, index) => {
        const section = article.sections[index];
        link.hidden = !section;
        if (section) {
          link.href = `#learning-topic-${index + 1}`;
          link.textContent = `${String(index + 1).padStart(2, "0")}. ${section.title}`;
        }
      });
      return;
    }

    const keyPoints = template?.querySelector(".questions-key");
    keyPoints?.replaceChildren(...article.sections.map((section, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.topicTarget = `topico-${index + 1}`;
      button.setAttribute("aria-controls", `topico-${index + 1}`);
      button.setAttribute("aria-label", `Ir para o tópico: ${section.title}`);
      button.textContent = section.title;
      return button;
    }));

    const body = template?.querySelector(".body-article");
    const content = article.sections.map((section, index) => (
      createContentSection(section, index, "topico")
    ));
    if (article.closing) {
      content.push(createContentSection(article.closing, content.length, "topico"));
    }
    body?.replaceChildren(...content);
  };

  const updateCategoryHeading = (categoryId) => {
    const heading = document.querySelector("#article-category-heading");
    if (!heading) return;

    const headings = {
      "section-all": 'Há conhecimento em todo o sítio. Nem sempre há<span class="word-accent"> direção.</span>',
      "section-perspectivas": 'Novos caminhos começam com uma <span class="word-accent">perspectiva.</span>',
      "section-orientacao": 'Conhecimento ganha sentido com <span class="word-accent">orientação.</span>',
      "section-aprendizagem": 'Aprender transforma <span class="word-accent">experiências.</span>',
      "section-oportunidades": 'Toda ideia pode tornar-se uma <span class="word-accent">oportunidade.</span>'
    };

    heading.innerHTML = headings[categoryId] || headings["section-all"];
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

  const transitionArticleView = (entering, leaving, onComplete) => {
    window.clearTimeout(transitionTimeout);
    [entering, leaving].forEach((element) => {
      element.classList.remove("is-changing", "is-animating", "is-next-container", "is-leaving");
    });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      entering.classList.remove("is-hidden");
      leaving.classList.add("is-hidden");
      onComplete?.();
      return;
    }

    entering.classList.remove("is-hidden");
    entering.classList.add("is-changing", "is-next-container");
    leaving.classList.add("is-changing", "is-leaving");

    if (entering === articleReader) {
      const { width, height } = entering.getBoundingClientRect();
      entering.style.setProperty("--article-reveal-radius", `${Math.ceil(Math.hypot(width, height))}px`);
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        entering.classList.remove("is-next-container");
        entering.classList.add("is-animating");
      });
    });

    transitionTimeout = window.setTimeout(() => {
      leaving.classList.add("is-hidden");
      [entering, leaving].forEach((element) => {
        element.classList.remove("is-changing", "is-animating", "is-next-container", "is-leaving");
      });
      onComplete?.();
    }, 520);
  };

  const showListing = () => {
    closeActionsPanel();
    readerToolbar?.classList.add("is-hidden");
    transitionArticleView(articleListing, articleReader, () => {
      if (activeCard?.isConnected) activeCard.focus();
      else articleListing.querySelector('[data-article-category]:not(.is-hidden) [data-article-card]')?.focus();
    });
    articleReader.setAttribute("aria-hidden", "true");
    logo?.classList.remove("is-hidden");
    headerActions?.classList.remove("is-hidden");
    headerNavigation?.classList.remove("is-hidden");
    backButton?.classList.add("is-hidden");
    document.body.classList.remove("article-is-open");
    document.title = "Artigos | Sleydex";
    const url = new URL(window.location.href);
    url.hash = "";
    window.history.replaceState(window.history.state, "", url);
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

    const article = articleCatalog.find((item) => item.id === articleId);
    if (article) renderArticleContent(template, article);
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
    setArticleLocation(card);
    transitionArticleView(articleReader, articleListing);
    articleReader.setAttribute("aria-hidden", "false");
    logo?.classList.add("is-hidden");
    headerActions?.classList.add("is-hidden");
    headerNavigation?.classList.add("is-hidden");
    backButton?.classList.remove("is-hidden");
    readerToolbar?.classList.remove("is-hidden");
    closeActionsPanel();
    if (socialShareStatus) socialShareStatus.textContent = "";
    document.body.classList.add("article-is-open");
    document.title = `${title} | Sleydex`;
    articleReader.scrollIntoView({ behavior: "smooth", block: "start" });
    articleReader.focus({ preventScroll: true });
  };

  const selectCategory = (control, moveFocus = false) => {
    const targetId = control.dataset.categoryTarget;
    const targetPanel = document.getElementById(targetId);
    if (!targetPanel) return;

    updateCategoryHeading(targetId);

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

  const selectCategoryFromUrl = () => {
    const category = new URLSearchParams(window.location.search).get("category") || "all";
    const targetId = `section-${category}`;
    const selectedTab = [...categoryNav.querySelectorAll('[role="tab"]')]
      .find((tab) => tab.dataset.categoryTarget === targetId);
    selectCategory(selectedTab || categoryNav.querySelector('[role="tab"]'));
  };

  if (refreshCategoryOnly) {
    selectCategoryFromUrl();
    return;
  }

  const updateRelatedEmptyState = () => {
    if (relatedEmptyState) relatedEmptyState.hidden = Boolean(relatedArticles?.children.length);
  };
  updateRelatedEmptyState();
  if (relatedArticles && relatedEmptyState) {
    relatedContentObserver = new MutationObserver(updateRelatedEmptyState);
    relatedContentObserver.observe(relatedArticles, { childList: true });
  }

  setArticleView("cards");
  setReadingPalette("paper");
  articleViewToggle?.addEventListener("click", (event) => {
    const control = event.target.closest("[data-article-view]");
    if (control && articleViewToggle.contains(control)) {
      setArticleView(control.dataset.articleView);
    }
  });

  categoryNav.addEventListener("click", (event) => {
    const control = event.target.closest('[role="tab"][data-category-target]');
    if (control) selectCategory(control);
  });

  categoryNav.addEventListener("keydown", (event) => {
    const tabs = [...categoryNav.querySelectorAll('[role="tab"]')];
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex < 0) return;

    if (event.key === " ") {
      event.preventDefault();
      tabs[currentIndex].click();
      return;
    }

    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    tabs[nextIndex].focus();
    tabs[nextIndex].click();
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
    const shareControl = event.target.closest("[data-share-network]");
    if (shareControl) {
      void shareArticleToNetwork(shareControl.dataset.shareNetwork);
      return;
    }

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

  const handleToolbarClick = async (event) => {
    const button = event.target.closest("button");
    if (!button || !readerToolbar?.contains(button)) return;

    if (button === actionsTrigger) {
      if (!actionsPanel || !actionsTrigger) return;
      const isOpen = !actionsPanel.hidden;
      actionsPanel.hidden = isOpen;
      actionsTrigger.setAttribute("aria-expanded", String(!isOpen));
      return;
    }

    if (button.dataset.readerAction === "share") {
      await shareArticle();
    } else if (button.dataset.readerAction === "copy-link") {
      await copyArticleLink();
    }
  };

  const handleOutsideActionClick = (event) => {
    if (readerToolbar && !readerToolbar.contains(event.target)) closeActionsPanel();
  };

  readerToolbar?.addEventListener("click", handleToolbarClick);
  document.addEventListener("click", handleOutsideActionClick);

  const handleKeydown = (event) => {
    if (event.key !== "Escape") return;
    if (actionsPanel && !actionsPanel.hidden) {
      closeActionsPanel(true);
      event.stopPropagation();
      return;
    }
    if (!articleReader.classList.contains("is-hidden")) showListing();
  };
  document.addEventListener("keydown", handleKeydown);

  updateGallery(articleReader.querySelector('[data-template="1"]'));
  selectCategoryFromUrl();
  const linkedCard = window.location.hash
    ? document.getElementById(window.location.hash.slice(1))
    : null;
  if (linkedCard?.matches("[data-article-card]")) showReader(linkedCard);

  return () => {
    window.clearTimeout(transitionTimeout);
    relatedContentObserver?.disconnect();
    document.removeEventListener("keydown", handleKeydown);
    document.removeEventListener("click", handleOutsideActionClick);
    readerToolbar?.removeEventListener("click", handleToolbarClick);
  };
}
