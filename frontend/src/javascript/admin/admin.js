import { initTheme } from "../actions/theme.js";
import { initAdminNavigation } from "../core/adminNavigation.js";

const swup = initAdminNavigation();

initTheme();
swup.hooks.on("page:view", initTheme);