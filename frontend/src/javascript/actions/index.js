/** Ponto de entrada: inicializa apenas os módulos aplicáveis à página atual. */
import { initMenu } from "../core/menu.js";
import { initHomePage } from "../pages/home.js";
import { initArticlesPage } from "../pages/articles.js";
import { initProjectsPage } from "../pages/projects.js";
import { initFeedbacksPage } from "../pages/feedbacks.js";
import { initContactPage } from "../pages/contact.js";
import { initAuthPages } from "../pages/auth.js";
import { initTheme } from "./addEvent.js";

document.addEventListener("DOMContentLoaded", () => {
  initMenu();
  initTheme();
  initHomePage();
  initArticlesPage();
  initProjectsPage();
  initFeedbacksPage();
  initContactPage();
  initAuthPages();
});
