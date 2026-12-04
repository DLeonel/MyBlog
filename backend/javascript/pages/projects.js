/** Interações exclusivas da galeria de projetos. */
export function initProjectsPage() {
  const grid = document.querySelector("#projects-grid");
  const filters = document.querySelectorAll("[data-project-filter]");
  const cards = [...document.querySelectorAll("[data-project-card]")];
  const count = document.querySelector("#projects-count");
  const emptyState = document.querySelector("#projects-empty");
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

  const projectDetails = {
    playdex: {
      title: "PlayDex",
      category: "Aplicação móvel",
      status: "Em construção",
      stack: "React Native · Expo · TypeScript",
      description: "Um leitor de música local pensado para organizar e reproduzir os ficheiros de áudio do próprio dispositivo. A proposta explora uma experiência de reprodução elegante, personalizável e centrada na biblioteca pessoal.",
      imageAlt: "Imagem de apresentação do PlayDex",
      actions: [{ label: "Distribuição", href: "./speaking.html", icon: "bi-google-play", primary: true }]
    },
    entrelinhas: {
      title: "Entrelinhas",
      category: "Plataforma web · Literatura",
      status: "Em construção",
      stack: "Aplicação web · Comunidade de leitura",
      description: "Uma plataforma de discussão literária para leitores, clubes de leitura e escritores. O foco está na troca de interpretações, citações, debates e descoberta de obras — não num feed generalista.",
      imageAlt: "Imagem de apresentação do Entrelinhas",
      actions: [{ label: "Feedbacks Disponíveis", href: "./speaking.html", icon: "bi-chat-dots", primary: true }]
    },
    olongo: {
      title: "Lumin",
      category: "Bagagem Estudantil · Didático",
      status: "Protótipo",
      stack: "React · Vite · Book",
      description: "Um protótipo para guiar, faclitar armazenamento. A exploração inclui uma experiência satisfatória  e informação útil para conhecer melhor desempenho academico.",
      imageAlt: "Imagem de apresentação do Lumin",
      actions: [{ label: "Conhecer o conceito", href: "./speaking.html", icon: "bi-arrow-up-right", primary: true }]
    },
    "tira-coco": {
      title: "Tira o Cocô do Meio",
      category: "Jogo · Experiência de aprendizagem",
      status: "Em construção",
      stack: "Python · Pygame",
      description: "Um pequeno projeto de jogo criado para praticar lógica de programação, tratamento de eventos, desenho de elementos e adaptação da interface. Também serve como laboratório para explorar possibilidades de publicação em dispositivos móveis.",
      imageAlt: "Imagem de apresentação do jogo Tira o Cocô do Meio",
      actions: [{ label: "Conversar sobre o jogo", href: "./speaking.html", icon: "bi-chat-dots", primary: true }]
    },
    nexateach: {
      title: "NEXATEACH",
      category: "Plataforma educativa",
      status: "Protótipo",
      stack: "React · Vite · Desenvolvimento web",
      description: "Uma proposta de plataforma educativa desenvolvida no contexto de experimentação e aprendizagem. O projeto explora a organização de conteúdos e a criação de uma experiência digital de apoio ao ensino.",
      imageAlt: "Imagem de apresentação do NEXATEACH",
      actions: [{ label: "Falar sobre o projeto", href: "./speaking.html", icon: "bi-chat-dots", primary: true }]
    }
  };

  let lastFocusedElement = null;

  const updateCount = (visible) => {
    if (count) count.textContent = `${String(visible).padStart(2, "0")} ${visible === 1 ? "projeto" : "projetos"}`;
    if (emptyState) emptyState.classList.toggle("is-hidden", visible !== 0);
  };

  const filterProjects = (filter) => {
    let visible = 0;
    cards.forEach((card) => {
      const matches = filter === "all" || card.dataset.projectStatus === filter;
      card.classList.toggle("is-filtered-out", !matches);
      if (matches) visible += 1;
    });
    filters.forEach((button) => {
      const isActive = button.dataset.projectFilter === filter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
    updateCount(visible);
  };

  const closeDialog = () => {
    dialog.classList.add("is-hidden");
    backdrop.classList.add("is-hidden");
    dialog.setAttribute("aria-hidden", "true");
    document.body.classList.remove("project-dialog-open");
    document.body.style.overflow = "";
    dialogActions.replaceChildren();
    lastFocusedElement?.focus();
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
    closeButton?.focus();
  };

  filters.forEach((button) => {
    button.addEventListener("click", () => filterProjects(button.dataset.projectFilter));
  });

  grid.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-project-open]");
    if (trigger) openDialog(trigger.dataset.projectOpen, trigger);
  });

  backdrop.addEventListener("click", closeDialog);
  closeButton?.addEventListener("click", closeDialog);

  document.addEventListener("keydown", (event) => {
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
  });

  filterProjects("all");
}
