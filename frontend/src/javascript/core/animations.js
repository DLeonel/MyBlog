const cardSelector = [
  ".project-card",
  ".feedback-campaign-card",
  ".feedbacks-principle",
  ".contact-channel",
  ".article-empty-state",
  ".article-social-comment"
].join(", ");

const headingSelector = [
  ".auth-intro h1",
  ".article-empty-state h2",
  ".article-related > h2",
  ".feedbacks-section-heading h2",
  ".contact-panel-heading h3",
  ".project-card-title"
].join(", ");

export function initPageAnimations() {
  let destroyed = false;
  let observer;
  let gsap;
  const animations = [];

  const animate = (element) => {
    if (destroyed || !gsap || element.dataset.motionAnimated === "true") return;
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

      const elements = [...document.querySelectorAll(`${cardSelector}, ${headingSelector}`)]
        .filter((element) => !element.closest("[data-template]"));
      if (!elements.length) return;

      if (!("IntersectionObserver" in window)) {
        elements.forEach(animate);
        return;
      }

      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          animate(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

      elements.forEach((element) => observer.observe(element));
    })
    .catch((error) => {
      console.error("Não foi possível carregar as animações de entrada.", error);
    });

  return () => {
    destroyed = true;
    observer?.disconnect();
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
