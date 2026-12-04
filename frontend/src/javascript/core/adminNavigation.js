import Swup from "swup";
import SwupBodyClassPlugin from "@swup/body-class-plugin";
import SwupHeadPlugin from "@swup/head-plugin";

export function initAdminNavigation() {
  const swup = new Swup({
    containers: ["#admin-header", "#admin-sidebar", "#main-content"],
    animationSelector: ".admin-main",
    plugins: [
      new SwupHeadPlugin({ awaitAssets: true }),
      new SwupBodyClassPlugin()
    ]
  });

  swup.hooks.on("visit:start", (visit) => {
    visit.animation.name = "overlay";
    visit.animation.scope = "html";
    visit.animation.selector = ".admin-main";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      visit.animation.animate = false;
    }
  });

  return swup;
}
