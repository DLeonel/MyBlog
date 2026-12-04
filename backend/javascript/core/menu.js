/** Funcionalidade global: carregamento, estado ativo e controlo do menu móvel. */
const MENU_URL = new URL("../../components/menuMobile.html", import.meta.url);

export async function initMenu() {
  const menu = document.querySelector("[data-menu-container], [data-boxMenu]");
  const menuButton = document.querySelector("#menu-toggle, #btnMenuBar");

  if (!menu || !menuButton) return;

  const toggleMenu = (forceClose = false) => {
    const isOpen = menu.classList.contains("is-visible") || menu.classList.contains("visiblit");
    const shouldOpen = forceClose ? false : !isOpen;

    menu.classList.toggle("is-visible", shouldOpen);
    menu.classList.toggle("is-hidden", !shouldOpen);
    menu.classList.toggle("visiblit", shouldOpen);
    menu.classList.toggle("no-visiblit", !shouldOpen);
    menu.classList.toggle("is-active", shouldOpen);
    menuButton.classList.toggle("btn-close", shouldOpen);
    menuButton.setAttribute("aria-expanded", String(shouldOpen));
    menuButton.setAttribute("aria-label", shouldOpen ? "Fechar menu" : "Abrir menu");
    document.body.classList.toggle("menu-is-open", shouldOpen);
    document.body.style.overflow = shouldOpen ? "hidden" : "";
  };

  menuButton.addEventListener("click", () => toggleMenu());
  menu.addEventListener("click", (event) => {
    if (event.target.closest("[data-menu-close]")) {
      toggleMenu(true);
      return;
    }

    const link = event.target.closest("a[href]");
    if (link) toggleMenu(true);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") toggleMenu(true);
  });

  try {
    const response = await fetch(MENU_URL);
    if (!response.ok) throw new Error(`Falha ao carregar o menu (${response.status}).`);
    menu.innerHTML = await response.text();

    const currentPath = window.location.pathname.replace(/\\/g, "/").replace(/\/$/, "");
    menu.querySelectorAll("a[href]").forEach((link) => {
      const targetUrl = new URL(link.getAttribute("href"), window.location.href);
      const targetPath = targetUrl.pathname.replace(/\/$/, "");
      const isCurrentPage = targetPath === currentPath;

      if (isCurrentPage) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  } catch (error) {
    console.error("Não foi possível carregar o menu:", error);
  }
}
