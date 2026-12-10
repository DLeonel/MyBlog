/** Interações exclusivas da galeria de projetos. */
export function initProjectsPage() {
  const grid = document.querySelector("#projects-grid");
  const filters = document.querySelectorAll("[data-project-filter]");
  const cards = [...document.querySelectorAll("[data-project-card]")];
  const count = document.querySelector("#projects-count");
  const emptyState = document.querySelector("#projects-empty");
  const carouselMarkers = document.querySelector("#projects-carousel-markers");
  const carouselFooter = document.querySelector(".projects-carousel-footer");
  const carouselStatus = document.querySelector("#projects-carousel-status");
  const carousel = grid?.closest(".projects-carousel");
  const carouselRegion = grid?.closest(".projects-gallery-section");
  const dialog = document.querySelector("#project-dialog");
  const backdrop = document.querySelector("#project-dialog-backdrop");
  const closeButton = document.querySelector("#project-dialog-close");
  const dialogImage = document.querySelector("#project-dialog-image");
  const dialogCategory = document.querySelector("#project-dialog-category");
  const dialogStatus = document.querySelector("#project-dialog-status");
  const dialogStack = document.querySelector("#project-dialog-stack");
  const dialogTitle = document.querySelector("#project-dialog-title");
  const dialogDescription = document.querySelector("#project-dialog-description");
  const dialogActions = document.querySelector("#project-dialog-actions");

  if (!grid || !dialog || !backdrop || cards.length === 0) return;

  const controller = new AbortController();
  const { signal } = controller;
  const projectDetails = {
    playdex: {
      title: "PlayDex",
      category: "Aplicação móvel",
      status: "Em construção",
      stack: "React Native · Expo · TypeScript",
      description: "Um leitor de música local pensado para organizar e reproduzir os ficheiros de áudio do próprio dispositivo. A proposta explora uma experiência de reprodução elegante, personalizável e centrada na biblioteca pessoal.",
      imageAlt: "Imagem de apresentação do PlayDex",
      actions: [{ label: "Distribuição", href: "./contact.html", icon: "bi-google-play", primary: true }]
    },
    entrelinhas: {
      title: "Entrelinhas",
      category: "Plataforma web · Literatura",
      status: "Em construção",
      stack: "Aplicação web · Comunidade de leitura",
      description: "Uma plataforma de discussão literária para leitores, clubes de leitura e escritores. O foco está na troca de interpretações, citações, debates e descoberta de obras — não num feed generalista.",
      imageAlt: "Imagem de apresentação do Entrelinhas",
      actions: [{ label: "Feedbacks Disponíveis", href: "./contact.html", icon: "bi-chat-dots", primary: true }]
    },
    olongo: {
      title: "Lumin",
      category: "Bagagem Estudantil · Didático",
      status: "Protótipo",
      stack: "React · Vite · Book",
      description: "Um protótipo para guiar, faclitar armazenamento. A exploração inclui uma experiência satisfatória  e informação útil para conhecer melhor desempenho academico.",
      imageAlt: "Imagem de apresentação do Lumin",
      actions: [{ label: "Conhecer o conceito", href: "./contact.html", icon: "bi-arrow-up-right", primary: true }]
    },
    "tira-coco": {
      title: "Tira o Cocô do Meio",
      category: "Jogo · Experiência de aprendizagem",
      status: "Em construção",
      stack: "Python · Pygame",
      description: "Um pequeno projeto de jogo criado para praticar lógica de programação, tratamento de eventos, desenho de elementos e adaptação da interface. Também serve como laboratório para explorar possibilidades de publicação em dispositivos móveis.",
      imageAlt: "Imagem de apresentação do jogo Tira o Cocô do Meio",
      actions: [{ label: "Conversar sobre o jogo", href: "./contact.html", icon: "bi-chat-dots", primary: true }]
    },
    nexateach: {
      title: "NEXATEACH",
      category: "Plataforma educativa",
      status: "Protótipo",
      stack: "React · Vite · Desenvolvimento web",
      description: "Uma proposta de plataforma educativa desenvolvida no contexto de experimentação e aprendizagem. O projeto explora a organização de conteúdos e a criação de uma experiência digital de apoio ao ensino.",
      imageAlt: "Imagem de apresentação do NEXATEACH",
      actions: [{ label: "Falar sobre o projeto", href: "./contact.html", icon: "bi-chat-dots", primary: true }]
    }
  };

  let lastFocusedElement = null;
  let visibleCards = [];
  let activeIndex = 0;
  let autoplayTimer = 0;
  let pointerOverCards = false;
  const hoveredCards = new Set();
  let focusWithinProjects = false;
  let carouselInView = !("IntersectionObserver" in window);
  let isDialogOpen = false;
  let carouselObserver = null;
  let pointerStart = null;
  let suppressCardClick = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let autoplayEnabled = !reducedMotion.matches;
  const autoplayInterval = 6500;

  const stopAutoplay = () => {
    window.clearTimeout(autoplayTimer);
    autoplayTimer = 0;
  };

  cards.forEach((card, index) => {
    const title = card.querySelector(".project-card-title")?.textContent.trim();
    const trigger = card.querySelector("[data-project-open]");
    if (trigger) trigger.dataset.detailsLabel = trigger.getAttribute("aria-label") || "";
    card.setAttribute("role", "group");
    card.setAttribute("aria-roledescription", "diapositivo");
    card.setAttribute("aria-label", `Projeto ${index + 1} de ${cards.length}: ${title || "Projeto"}`);
  });

  const updateCount = () => {
    if (!count) return;
    if (!visibleCards.length) {
      count.textContent = "00 projetos";
      return;
    }

    count.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(visibleCards.length).padStart(2, "0")} ${visibleCards.length === 1 ? "projeto" : "projetos"}`;
  };

  const renderMarkers = () => {
    if (!carouselMarkers) return;
    const markers = visibleCards.map((_, index) => {
      const marker = document.createElement("span");
      marker.className = "projects-carousel-marker";
      if (index === activeIndex) marker.setAttribute("aria-current", "true");
      return marker;
    });
    carouselMarkers.replaceChildren(...markers);
  };

  const updateCardPositions = () => {
    cards.forEach((card) => {
      const index = visibleCards.indexOf(card);
      let position = "hidden";
      if (index === activeIndex) {
        position = "active";
      } else if (visibleCards.length > 2 && index === (activeIndex - 1 + visibleCards.length) % visibleCards.length) {
        position = "previous";
      } else if (visibleCards.length > 1 && index === (activeIndex + 1) % visibleCards.length) {
        position = "next";
      }

      const hidden = position === "hidden";
      const trigger = card.querySelector("[data-project-open]");
      const title = card.querySelector(".project-card-title")?.textContent.trim() || "Projeto";
      card.dataset.carouselPosition = position;
      card.inert = hidden;
      card.setAttribute("aria-hidden", String(hidden));
      if (position === "active") {
        card.setAttribute("aria-current", "true");
      } else {
        card.removeAttribute("aria-current");
      }

      if (trigger) {
        if (position === "active") {
          trigger.setAttribute("aria-label", trigger.dataset.detailsLabel);
          trigger.setAttribute("aria-haspopup", "dialog");
        } else {
          trigger.setAttribute("aria-label", `Mostrar ${title} no centro`);
          trigger.removeAttribute("aria-haspopup");
        }
      }
    });
  };

  const scheduleAutoplay = () => {
    stopAutoplay();
    if (
      !autoplayEnabled
      || visibleCards.length < 2
      || pointerOverCards
      || focusWithinProjects
      || !carouselInView
      || isDialogOpen
      || document.visibilityState !== "visible"
    ) return;

    autoplayTimer = window.setTimeout(() => {
      autoplayTimer = 0;
      setActiveProject((activeIndex + 1) % visibleCards.length, false);
    }, autoplayInterval);
  };

  const updateCarousel = (announce = false) => {
    updateCardPositions();
    renderMarkers();
    updateCount();
    scheduleAutoplay();

    if (announce && carouselStatus && visibleCards[activeIndex]) {
      const title = visibleCards[activeIndex].querySelector(".project-card-title")?.textContent.trim();
      carouselStatus.textContent = `Projeto ${activeIndex + 1} de ${visibleCards.length}: ${title || "Projeto"}.`;
    }
  };

  const setActiveProject = (index, announce = true) => {
    if (!visibleCards.length || index < 0 || index >= visibleCards.length) return;
    activeIndex = index;
    updateCarousel(announce);
  };

  const refreshCarousel = (reset = true) => {
    stopAutoplay();
    visibleCards = cards.filter((card) => !card.classList.contains("is-filtered-out"));
    grid.hidden = visibleCards.length === 0;
    if (carouselFooter) carouselFooter.hidden = visibleCards.length === 0;
    if (emptyState) emptyState.classList.toggle("is-hidden", visibleCards.length !== 0);
    grid.dataset.carouselReady = "true";
    activeIndex = reset ? 0 : Math.min(activeIndex, Math.max(0, visibleCards.length - 1));
    updateCarousel(false);
  };

  const moveBySwipe = (direction) => {
    if (visibleCards.length < 2) return;
    const nextIndex = (activeIndex + direction + visibleCards.length) % visibleCards.length;
    setActiveProject(nextIndex);
  };

  const handlePointerUp = (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.pointerId) return;
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    pointerStart = null;

    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
    suppressCardClick = true;
    moveBySwipe(deltaX < 0 ? 1 : -1);
    window.setTimeout(() => { suppressCardClick = false; }, 0);
  };

  const cancelPointer = () => {
    pointerStart = null;
  };

  const refreshCarouselOnFilter = (filter, announce = true) => {
    cards.forEach((card) => {
      const matches = filter === "all" || card.dataset.projectStatus === filter;
      card.classList.toggle("is-filtered-out", !matches);
    });
    filters.forEach((button) => {
      const isActive = button.dataset.projectFilter === filter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
    refreshCarousel(true);
    if (announce && carouselStatus) {
      carouselStatus.textContent = visibleCards.length
        ? `${visibleCards.length} ${visibleCards.length === 1 ? "projeto encontrado." : "projetos encontrados."}`
        : "Nenhum projeto encontrado nesta categoria.";
    }
  };

  const closeDialog = () => {
    dialog.classList.add("is-hidden");
    backdrop.classList.add("is-hidden");
    dialog.setAttribute("aria-hidden", "true");
    document.body.classList.remove("project-dialog-open");
    document.body.style.overflow = "";
    dialogActions.replaceChildren();
    isDialogOpen = false;
    lastFocusedElement?.focus();
    scheduleAutoplay();
  };

  const openDialog = (projectId, trigger) => {
    const details = projectDetails[projectId];
    const card = cards.find((item) => item.dataset.projectId === projectId);
    if (!details || !card) return;

    lastFocusedElement = trigger;
    const image = card.querySelector(".project-card-visual img");
    dialogTitle.textContent = details.title;
    dialogCategory.textContent = details.category;
    dialogStatus.textContent = details.status;
    dialogStack.textContent = details.stack;
    dialogDescription.textContent = details.description;
    dialogImage.src = image?.currentSrc || image?.src || "";
    dialogImage.alt = details.imageAlt;

    details.actions.forEach((action) => {
      const link = document.createElement("a");
      link.href = action.href;
      link.className = action.primary ? "primary-action" : "";
      const icon = document.createElement("i");
      icon.className = `bi ${action.icon}`;
      icon.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = action.label;
      link.append(icon, label);
      dialogActions.append(link);
    });

    dialog.classList.remove("is-hidden");
    backdrop.classList.remove("is-hidden");
    dialog.setAttribute("aria-hidden", "false");
    document.body.classList.add("project-dialog-open");
    document.body.style.overflow = "hidden";
    isDialogOpen = true;
    stopAutoplay();
    closeButton?.focus();
  };

  filters.forEach((button) => {
    button.addEventListener(
      "click",
      () => refreshCarouselOnFilter(button.dataset.projectFilter),
      { signal }
    );
  });

  grid.addEventListener("click", (event) => {
    if (suppressCardClick) {
      event.preventDefault();
      suppressCardClick = false;
      return;
    }

    const trigger = event.target.closest("[data-project-open]");
    if (!trigger) return;
    const card = trigger.closest("[data-project-card]");
    const index = visibleCards.indexOf(card);
    if (index < 0) return;

    if (index !== activeIndex) {
      setActiveProject(index);
      return;
    }
    openDialog(trigger.dataset.projectOpen, trigger);
  }, { signal });

  grid.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    pointerStart = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  }, { signal });
  window.addEventListener("pointerup", handlePointerUp, { passive: true, signal });
  window.addEventListener("pointercancel", cancelPointer, { passive: true, signal });
  cards.forEach((card) => {
    card.addEventListener("pointerenter", () => {
      hoveredCards.add(card);
      pointerOverCards = true;
      stopAutoplay();
    }, { signal });
    card.addEventListener("pointerleave", () => {
      hoveredCards.delete(card);
      pointerOverCards = hoveredCards.size > 0;
      if (!pointerOverCards) scheduleAutoplay();
    }, { signal });
  });
  carouselRegion?.addEventListener("focusin", () => {
    focusWithinProjects = true;
    stopAutoplay();
  }, { signal });
  carouselRegion?.addEventListener("focusout", (event) => {
    if (!carouselRegion.contains(event.relatedTarget)) {
      focusWithinProjects = false;
      scheduleAutoplay();
    }
  }, { signal });
  document.addEventListener("visibilitychange", scheduleAutoplay, { signal });
  reducedMotion.addEventListener("change", (event) => {
    autoplayEnabled = !event.matches;
    scheduleAutoplay();
  }, { signal });
  if ("IntersectionObserver" in window && carousel) {
    carouselObserver = new IntersectionObserver(([entry]) => {
      carouselInView = entry.isIntersecting;
      scheduleAutoplay();
    }, { threshold: 0.1 });
    carouselObserver.observe(carousel);
  }

  backdrop.addEventListener("click", closeDialog, { signal });
  closeButton?.addEventListener("click", closeDialog, { signal });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !dialog.classList.contains("is-hidden")) closeDialog();
    if (event.key === "Tab" && !dialog.classList.contains("is-hidden")) {
      const focusable = [...dialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      if (focusable.length === 0) return;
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
  }, { signal });

  refreshCarouselOnFilter("all", false);
  return () => {
    controller.abort();
    stopAutoplay();
    carouselObserver?.disconnect();
    document.body.classList.remove("project-dialog-open");
    document.body.style.overflow = "";
  };
}
