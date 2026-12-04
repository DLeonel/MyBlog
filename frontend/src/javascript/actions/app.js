/** Ponto de entrada: inicializa apenas os módulos aplicáveis à página atual. */
import { initMenu, updateCurrentMenuPage } from "../core/menu.js";
import { initHomePage } from "../pages/home.js";
import { initArticlesPage } from "../pages/articles.js";
import { initProjectsPage } from "../pages/projects.js";
import { initFeedbacksPage } from "../pages/feedback.js";
import { initContactPage } from "../pages/contact.js";
import { initAuthPages } from "../pages/auth.js";
import { initTheme } from "./theme.js";
import { initSwup } from "../core/navigation.js";
import { initPageAnimations } from "../core/animations.js";

const swup = initSwup();
const pageInitializers = [
  initHomePage,
  initArticlesPage,
  initProjectsPage,
  initFeedbacksPage,
  initContactPage,
  initAuthPages
];
let pageCleanups = [];
let pageGeneration = 0;

function cleanupCurrentPage() {
  pageGeneration += 1;
  pageCleanups.forEach((cleanup) => cleanup());
  pageCleanups = [];
}

function initializePage() {
  cleanupCurrentPage();
  const animationCleanup = initPageAnimations();
  if (typeof animationCleanup === "function") pageCleanups.push(animationCleanup);
  const aboutPage = document.querySelector(".about-page");
  if (aboutPage) {
    const generation = pageGeneration;
    import("../pages/about.js")
      .then(({ initAboutPage }) => {
        if (generation !== pageGeneration || !aboutPage.isConnected) return;
        const cleanup = initAboutPage();
        if (typeof cleanup === "function") pageCleanups.push(cleanup);
      })
      .catch((error) => {
        console.error("Could not initialize the About page animations.", error);
      });
  }

  pageInitializers.forEach((initialize) => {
    const cleanup = initialize();
    if (typeof cleanup === "function") pageCleanups.push(cleanup);
  });
}

swup.hooks.on("content:replace", (visit) => {
  if (!visit.containers.includes("#article-category-results")) {
    cleanupCurrentPage();
  }
});

swup.hooks.on("page:view", (visit) => {
  if (visit.containers.includes("#article-category-results")) {
    initArticlesPage({ refreshCategoryOnly: true });
    return;
  }

  initTheme();
  initializePage();
  updateCurrentMenuPage();
});

document.addEventListener("DOMContentLoaded", () => {
  initMenu();
  initTheme();
  initializePage();
});
