import Swup from "swup";
import SwupBodyClassPlugin from "@swup/body-class-plugin";
import SwupFragmentPlugin from "@swup/fragment-plugin";
import SwupHeadPlugin from "@swup/head-plugin";
import SwupParallelPlugin from "@swup/parallel-plugin";

const articlePath = /\/pages\/public\/articles\.html(?:\?category=(?:all|perspectivas|orientacao|aprendizagem|oportunidades))?$/;
const articleCategoryPath = /\/pages\/public\/articles\.html\?category=(?:all|perspectivas|orientacao|aprendizagem|oportunidades)$/;

export function initSwup() {
  const swup = new Swup({
    containers: ["#site-header", "main"],
    plugins: [
      new SwupHeadPlugin({ awaitAssets: true }),
      new SwupBodyClassPlugin(),
      new SwupFragmentPlugin({
        rules: [{
          from: articlePath,
          to: articleCategoryPath,
          containers: ["#article-category-results"],
          name: "article-filter"
        }]
      }),
      new SwupParallelPlugin({ containers: ["main"] })
    ]
  });

  swup.hooks.on("visit:start", (visit) => {
    const isArticleFilter = visit.containers.includes("#article-category-results");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (isArticleFilter) {
      visit.animation.parallel = false;
      if (reduceMotion) visit.animation.animate = false;
      return;
    }

    const trigger = visit.trigger.el;
    const animation = trigger?.dataset.swupAnimation === "circle" ? "circle" : "overlay";
    visit.animation.name = animation;
    visit.animation.scope = "html";
    visit.animation.parallel = animation === "circle";
    visit.animation.wait = animation === "circle";

    if (reduceMotion) {
      visit.animation.animate = false;
    }

    if (animation === "circle" && trigger) {
      const bounds = trigger.getBoundingClientRect();
      document.documentElement.style.setProperty("--swup-origin-x", `${bounds.left + bounds.width / 2}px`);
      document.documentElement.style.setProperty("--swup-origin-y", `${bounds.top + bounds.height / 2}px`);
    }
  });

  return swup;
}
