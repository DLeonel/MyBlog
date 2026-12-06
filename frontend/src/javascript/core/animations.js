const cardSelector = [
  ".project-card",
  ".feedback-campaign-card",
  ".feedbacks-principle",
  ".contact-channel",
  ".article-empty-state",
  ".article-social-comment",
  ".story-card",
  ".featured-card",
  ".statistic-item",
  ".box-articles > [data-article-card]"
].join(", ");

const headingSelector = [
  ".auth-intro h1",
  ".article-empty-state h2",
  ".article-related > h2",
  ".feedbacks-section-heading h2",
  ".contact-panel-heading h3",
  ".project-card-title",
  ".home-stories .section-heading",
  ".home-featured .section-heading"
].join(", ");

const reversibleSelector = [
  ".article-reader [data-template] .body-article :is(p, h2, h3, blockquote, pre)",
  ".article-reader [data-template] > .text-introdutorio"
].join(", ");

export function initPageAnimations() {
  let destroyed = false;
  let observer;
  let mutationObserver;
  let gsap;
  const animations = [];
  const pendingElements = new Set();
  const selector = `${cardSelector}, ${headingSelector}, ${reversibleSelector}`;

  const observeElement = (element) => {
    if (observer) {
      observer.observe(element);
    } else if (gsap && !("IntersectionObserver" in window)) {
      animate(element);
    } else {
      pendingElements.add(element);
    }
  };

  const inspectNode = (node, callback) => {
    if (!(node instanceof Element)) return;
    if (node.matches(selector)) callback(node);
    node.querySelectorAll(selector).forEach(callback);
  };

  if ("MutationObserver" in window) {
    mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.removedNodes.forEach((node) => inspectNode(node, (element) => observer?.unobserve(element)));
        record.addedNodes.forEach((node) => inspectNode(node, observeElement));
      });
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });
  }

  const animate = (element, entering = true) => {
    if (destroyed || !gsap) return;

    if (element.matches(reversibleSelector)) {
      if (!entering && element.dataset.motionSeen !== "true") return;
      gsap.killTweensOf(element);
      if (entering) {
        element.dataset.motionSeen = "true";
        const tween = gsap.fromTo(
          element,
          { autoAlpha: 0, y: 14 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.38,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility"
          }
        );
        animations.push(tween);
      } else {
        const tween = gsap.to(element, {
          autoAlpha: 0,
          y: 8,
          duration: 0.24,
          ease: "power1.in",
          overwrite: true
        });
        animations.push(tween);
      }
      return;
    }

    if (!entering || element.dataset.motionAnimated === "true") return;
    element.dataset.motionAnimated = "true";

    if (element.matches(headingSelector)) {
      const accessibleText = element.textContent.trim();
      const wordSpans = splitWords(element);
      if (wordSpans.length) {
        element.setAttribute("aria-label", accessibleText);
        const tween = gsap.fromTo(
          wordSpans,
          { autoAlpha: 0, y: 12 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.42,
            ease: "power2.out",
            stagger: 0.045,
            clearProps: "transform,opacity,visibility"
          }
        );
        animations.push(tween);
      }
      return;
    }

    const tween = gsap.fromTo(
      element,
      { autoAlpha: 0, y: 18 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.55,
        ease: "power2.out",
        clearProps: "transform,opacity,visibility"
      }
    );
    animations.push(tween);
  };

  import("gsap")
    .then(({ gsap: gsapInstance }) => {
      if (destroyed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap = gsapInstance;

      const elements = new Set([
        ...document.querySelectorAll(selector),
        ...pendingElements
      ]);
      pendingElements.clear();

      if (!("IntersectionObserver" in window)) {
        elements.forEach(animate);
        return;
      }

      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!entry.target.matches(reversibleSelector)) observer.unobserve(entry.target);
            animate(entry.target, true);
          } else {
            animate(entry.target, false);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

      elements.forEach(observeElement);
    })
    .catch((error) => {
      console.error("Não foi possível carregar as animações de entrada.", error);
    });

  return () => {
    destroyed = true;
    observer?.disconnect();
    mutationObserver?.disconnect();
    animations.forEach((animation) => animation.kill());
  };
}

function splitWords(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    if (walker.currentNode.textContent.trim()) textNodes.push(walker.currentNode);
  }

  const spans = [];
  textNodes.forEach((textNode) => {
    const fragment = document.createDocumentFragment();
    textNode.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        fragment.append(document.createTextNode(part));
        return;
      }

      const word = document.createElement("span");
      word.className = "motion-word";
      word.setAttribute("aria-hidden", "true");
      word.textContent = part;
      spans.push(word);
      fragment.append(word);
    });
    textNode.replaceWith(fragment);
  });

  return spans;
}
