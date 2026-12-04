/** Funcionalidade global: carregamento, estado ativo e controlo do menu móvel. */
import {
  AUTH_SESSION_CHANGE_EVENT,
  endAuthSession,
  getAuthSession
} from "./authSession.js";

const MENU_URL = new URL("../../components/mobile-menu.html", import.meta.url);

export async function initMenu() {
  const menu = document.querySelector("[data-menu-container], [data-boxMenu]");
  if (!menu) return;

  const toggleMenu = (forceClose = false) => {
    const menuButton = document.querySelector("#menu-toggle, #btnMenuBar");
    if (!menuButton) return;

    const isOpen = menu.classList.contains("is-visible") || menu.classList.contains("visiblit");
    const shouldOpen = forceClose ? false : !isOpen;

    if (shouldOpen) {
      const bounds = menuButton.getBoundingClientRect();
      menu.style.setProperty("--menu-origin-x", `${bounds.left + bounds.width / 2}px`);
      menu.style.setProperty("--menu-origin-y", `${bounds.top + bounds.height / 2}px`);
    } else if (menu.contains(document.activeElement)) {
      menuButton.focus();
    }

    menu.classList.toggle("is-visible", shouldOpen);
    menu.classList.toggle("is-hidden", !shouldOpen);
    menu.classList.toggle("visiblit", shouldOpen);
    menu.classList.toggle("no-visiblit", !shouldOpen);
    menu.classList.toggle("is-active", shouldOpen);
    menuButton.classList.toggle("btn-close", shouldOpen);
    menuButton.setAttribute("aria-expanded", String(shouldOpen));
    menuButton.setAttribute("aria-label", shouldOpen ? "Fechar menu" : "Abrir menu");
    menu.setAttribute("aria-hidden", String(!shouldOpen));
    menu.toggleAttribute("inert", !shouldOpen);
    document.body.classList.toggle("menu-is-open", shouldOpen);
    document.body.style.overflow = shouldOpen ? "hidden" : "";
  };

  const handleClick = (event) => {
    const menuButton = event.target.closest("#menu-toggle, #btnMenuBar");
    if (menuButton) {
      const panel = document.querySelector("#user-profile-panel");
      if (panel && !panel.hidden) {
        closeProfilePanel(document.querySelector("#user-auth"), panel);
      }

      const bounds = menuButton.getBoundingClientRect();
      menu.style.setProperty("--menu-origin-x", `${bounds.left + bounds.width / 2}px`);
      menu.style.setProperty("--menu-origin-y", `${bounds.top + bounds.height / 2}px`);
      toggleMenu();
      return;
    }

    const profileButton = event.target.closest("#user-auth");
    if (profileButton) {
      const panel = getOrCreateProfilePanel(profileButton);
      if (panel.hidden) {
        updateAuthControls();
        openProfilePanel(profileButton, panel);
      } else {
        closeProfilePanel(profileButton, panel);
      }
      return;
    }

    if (event.target.closest("#profile-logout, #finish-session")) {
      endAuthSession();
      const panel = document.querySelector("#user-profile-panel");
      if (panel) closeProfilePanel(document.querySelector("#user-auth"), panel);
      if (menu.contains(event.target)) toggleMenu(true);
      return;
    }

    const panel = document.querySelector("#user-profile-panel");
    if (panel && !panel.contains(event.target)) {
      closeProfilePanel(document.querySelector("#user-auth"), panel);
    }

    if (menu.contains(event.target) && event.target.closest("[data-menu-close], a[href]")) {
      toggleMenu(true);
    }
  };

  const handleKeydown = (event) => {
    if (event.key !== "Escape") return;
    toggleMenu(true);
    const panel = document.querySelector("#user-profile-panel");
    if (panel && !panel.hidden) {
      closeProfilePanel(document.querySelector("#user-auth"), panel, true);
    }
  };

  document.addEventListener("click", handleClick);
  document.addEventListener("keydown", handleKeydown);
  window.addEventListener(AUTH_SESSION_CHANGE_EVENT, updateAuthControls);
  window.addEventListener("resize", repositionProfilePanel);

  try {
    const response = await fetch(MENU_URL);
    if (!response.ok) throw new Error(`Falha ao carregar o menu (${response.status}).`);
    menu.innerHTML = await response.text();

    updateCurrentMenuPage();
    updateAuthControls();
  } catch (error) {
    console.error("Não foi possível carregar o menu:", error);
  }
}

function updateAuthControls() {
  const session = getAuthSession();
  const finishSession = document.querySelector("#finish-session");
  const startSession = document.querySelector(".userNotLoggedIn");

  if (finishSession) finishSession.hidden = !session;
  if (startSession) startSession.hidden = Boolean(session);

  const profileButton = document.querySelector("#user-auth");
  const panel = document.querySelector("#user-profile-panel");
  if (profileButton && panel) {
    renderProfilePanel(panel, session);
    profileButton.setAttribute("aria-haspopup", "dialog");
    profileButton.setAttribute("aria-controls", panel.id);
  }
}

function getOrCreateProfilePanel(profileButton) {
  let panel = document.querySelector("#user-profile-panel");
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "user-profile-panel";
    panel.className = "user-profile-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-labelledby", "user-profile-title");
    panel.hidden = true;
    profileButton.after(panel);
  }

  profileButton.setAttribute("aria-haspopup", "dialog");
  profileButton.setAttribute("aria-controls", panel.id);
  if (!profileButton.hasAttribute("aria-expanded")) {
    profileButton.setAttribute("aria-expanded", "false");
  }

  renderProfilePanel(panel, getAuthSession());
  return panel;
}

function renderProfilePanel(panel, session) {
  panel.replaceChildren();

  const heading = document.createElement("h2");
  heading.id = "user-profile-title";
  heading.className = "user-profile-name";
  heading.textContent = session ? session.name : "Perfil";
  panel.append(heading);

  const detail = document.createElement("p");
  detail.className = "user-profile-email";
  detail.textContent = session ? session.email : "Inicia sessão para aceder ao teu perfil.";
  panel.append(detail);

  if (session) {
    const logout = document.createElement("button");
    logout.id = "profile-logout";
    logout.type = "button";
    logout.className = "user-profile-action";
    logout.innerHTML = 'Terminar sessão <i class="bi bi-box-arrow-right" aria-hidden="true"></i>';
    panel.append(logout);
  } else {
    const login = document.createElement("a");
    login.href = "./login.html";
    login.className = "user-profile-action";
    login.dataset.swupAnimation = "circle";
    login.innerHTML = 'Iniciar sessão <i class="bi bi-box-arrow-in-right" aria-hidden="true"></i>';
    panel.append(login);
  }
}

function openProfilePanel(profileButton, panel) {
  panel.hidden = false;
  positionProfilePanel(profileButton, panel);
  profileButton.setAttribute("aria-expanded", "true");
}

function closeProfilePanel(profileButton, panel, returnFocus = false) {
  panel.hidden = true;
  profileButton?.setAttribute("aria-expanded", "false");
  if (returnFocus) profileButton?.focus();
}

function positionProfilePanel(profileButton, panel) {
  if (!profileButton || panel.hidden) return;
  const actions = profileButton.closest(".header-actions");
  if (!actions) return;

  const buttonBounds = profileButton.getBoundingClientRect();
  const actionsBounds = actions.getBoundingClientRect();
  const panelWidth = panel.getBoundingClientRect().width;
  const panelHeight = panel.offsetHeight;
  const maxLeft = window.innerWidth - panelWidth - 8;
  const left = Math.max(8, Math.min(buttonBounds.right - panelWidth, maxLeft));
  const belowTop = buttonBounds.bottom + 8;
  const top = belowTop + panelHeight <= window.innerHeight - 8
    ? belowTop
    : Math.max(8, buttonBounds.top - panelHeight - 8);

  panel.style.left = `${left - actionsBounds.left}px`;
  panel.style.top = `${top - actionsBounds.top}px`;
}

function repositionProfilePanel() {
  const panel = document.querySelector("#user-profile-panel");
  const profileButton = document.querySelector("#user-auth");
  if (panel && !panel.hidden) positionProfilePanel(profileButton, panel);
}

export function updateCurrentMenuPage() {
  const menu = document.querySelector("[data-menu-container], [data-boxMenu]");
  const menuPC = document.querySelector("#container-menu-dekstop");
  if (!menu) return;

  const currentPath = window.location.pathname.replace(/\\/g, "/").replace(/\/$/, "");
  menu.querySelectorAll("a[href]").forEach((link) => {
    const targetUrl = new URL(link.getAttribute("href"), window.location.href);
    const isCurrentPage = targetUrl.origin === window.location.origin
      && targetUrl.pathname.replace(/\/$/, "") === currentPath;

    if (isCurrentPage) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  if (!menuPC) return;

  menuPC.querySelectorAll("a[href]").forEach((link) => {
    const targetUrl = new URL(link.getAttribute("href"), window.location.href);
    const isCurrentPage = targetUrl.origin === window.location.origin
      && targetUrl.pathname.replace(/\/$/, "") === currentPath;

    if (isCurrentPage) {
      link.setAttribute("aria-current", "page");
      link.parentNode.setAttribute("class","current-page")
    } else {
      link.removeAttribute("aria-current");
      link.parentNode.removeAttribute("class")
    }
  });
}
