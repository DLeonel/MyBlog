import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function initAboutPage() {
  const page = document.querySelector(".about-page");
  const gallery = page?.querySelector("#about-portrait-gallery");
  const slides = [...(gallery?.querySelectorAll("[data-about-slide]") || [])];
  if (!page || !gallery || slides.length < 2) return;

  const previousButton = gallery.querySelector("[data-about-carousel-previous]");
  const nextButton = gallery.querySelector("[data-about-carousel-next]");
  const autoplayButton = gallery.querySelector("[data-about-carousel-toggle]");
  const status = page.querySelector("[data-about-carousel-status]");
  const story = page.querySelector("#about-story");
  const storyPaper = page.querySelector("#about-story-paper");
  const storyParagraphs = [...(story?.querySelectorAll(".about-story-content p") || [])];
  const signature = story?.querySelector(".about-story-signature");
  const fields = page.querySelector("#about-fields");
  const fieldCards = [...(fields?.querySelectorAll(".about-field-card") || [])];
  const principles = page.querySelector("#about-principles");
  const principleNotes = [...(principles?.querySelectorAll(".about-principles-list li") || [])];
  const media = gsap.matchMedia();
  let currentIndex = 0;
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const galleryBounds = gallery.getBoundingClientRect();
  let carouselVisible = galleryBounds.bottom > 0 && galleryBounds.top < window.innerHeight;
  let userPaused = false;
  let autoplayTimer = 0;
  let introTimeline;

  const stopAutoplay = () => {
    window.clearInterval(autoplayTimer);
    autoplayTimer = 0;
  };

  const startAutoplay = () => {
    stopAutoplay();
    if (reducedMotion || userPaused || !carouselVisible) return;
    autoplayTimer = window.setInterval(() => {
      showSlide(currentIndex + 1, true);
    }, 5000);
  };

  const updateCarouselState = (index) => {
    currentIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isCurrent = slideIndex === currentIndex;
      slide.classList.toggle("is-current", isCurrent);
      slide.setAttribute("aria-hidden", String(!isCurrent));
      slide.setAttribute("aria-label", `Imagem ${slideIndex + 1} de ${slides.length}`);
      slide.style.zIndex = String(slides.length - ((slideIndex - currentIndex + slides.length) % slides.length));
    });
    if (status) {
      status.textContent = `${String(currentIndex + 1).padStart(2, "0")} | ${String(slides.length).padStart(2, "0")}`;
    }
  };

  const layoutCarousel = (animate) => {
    const poses = [
      { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1 },
      { x: 13, y: 7, rotation: 4, scale: 0.96, autoAlpha: 0.86 },
      { x: -13, y: 13, rotation: -5, scale: 0.92, autoAlpha: 0.72 },
      { x: 7, y: 19, rotation: 2, scale: 0.88, autoAlpha: 0.58 }
    ];

    const values = slides.map((slide, index) => {
      const distance = (index - currentIndex + slides.length) % slides.length;
      return poses[Math.min(distance, poses.length - 1)];
    });

    slides.forEach((slide) => {
      slide.style.visibility = "visible";
    });

    if (!animate || reducedMotion) {
      slides.forEach((slide, index) => {
        gsap.set(slide, {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          autoAlpha: index === currentIndex ? 1 : 0
        });
      });
      return;
    }

    gsap.to(slides, {
      x: (index) => values[index].x,
      y: (index) => values[index].y,
      rotation: (index) => values[index].rotation,
      scale: (index) => values[index].scale,
      autoAlpha: (index) => values[index].autoAlpha,
      duration: 0.72,
      stagger: 0.035,
      ease: "back.out(1.4)",
      overwrite: "auto"
    });
  };

  const showSlide = (index, animate) => {
    if (introTimeline?.isActive()) introTimeline.kill();
    updateCarouselState(index);
    layoutCarousel(animate);
  };

  const refreshAutoplayControl = () => {
    if (!autoplayButton) return;
    autoplayButton.setAttribute(
      "aria-label",
      userPaused ? "Retomar rotação automática" : "Pausar rotação automática"
    );
    const icon = autoplayButton.querySelector("i");
    if (icon) icon.className = userPaused ? "bi bi-play-fill" : "bi bi-pause-fill";
  };

  const handlePrevious = () => {
    showSlide(currentIndex - 1, true);
    startAutoplay();
  };

  const handleNext = () => {
    showSlide(currentIndex + 1, true);
    startAutoplay();
  };

  const handleAutoplayToggle = () => {
    userPaused = !userPaused;
    refreshAutoplayControl();
    if (userPaused) stopAutoplay();
    else startAutoplay();
  };

  const handleCarouselVisibility = (self) => {
    carouselVisible = self.isActive;
    if (carouselVisible) startAutoplay();
    else stopAutoplay();
  };

  previousButton?.addEventListener("click", handlePrevious);
  nextButton?.addEventListener("click", handleNext);
  autoplayButton?.addEventListener("click", handleAutoplayToggle);
  refreshAutoplayControl();
  updateCarouselState(currentIndex);

  media.add(
    {
      reduce: "(prefers-reduced-motion: reduce)",
      mobile: "(max-width: 760px)",
      compact: "(max-height: 720px)",
      desktop: "(min-width: 761px)"
    },
    ({ conditions }) => {
      reducedMotion = conditions.reduce;
      stopAutoplay();
      gsap.killTweensOf(slides);

      if (reducedMotion) {
        layoutCarousel(false);
        return;
      }

      const contextCleanup = [];
      updateCarouselState(currentIndex);
      gsap.set(slides, {
        autoAlpha: 0,
        x: 0,
        y: 26,
        rotation: 0,
        scale: 0.82
      });
      slides.forEach((slide) => {
        slide.style.visibility = "visible";
      });
      introTimeline = gsap.timeline({
        onComplete: () => {
          layoutCarousel(true);
          startAutoplay();
        }
      }).to(slides, {
        autoAlpha: (index) => [1, 0.82, 0.68, 0.54][index] ?? 0.45,
        x: (index) => [0, 13, -13, 7][index] ?? 0,
        y: (index) => [0, 7, 13, 19][index] ?? 20,
        rotation: (index) => [0, 4, -5, 2][index] ?? 0,
        scale: (index) => [1, 0.96, 0.92, 0.88][index] ?? 0.86,
        duration: 0.72,
        stagger: 0.12,
        ease: "back.out(1.5)"
      });

      const carouselTrigger = ScrollTrigger.create({
        trigger: gallery,
        start: "top bottom",
        end: "bottom top",
        onToggle: handleCarouselVisibility
      });
      carouselVisible = carouselTrigger.isActive;

      if (story && storyPaper && storyParagraphs.length && signature) {
        storyParagraphs.forEach((paragraph) => {
          gsap.set(paragraph, { autoAlpha: 0, y: 12 });
        });
        gsap.set(signature, { autoAlpha: 0, y: 12 });
        const timeline = gsap.timeline({ paused: true });
        storyParagraphs.forEach((paragraph, index) => {
          timeline.to(paragraph, {
            autoAlpha: 1,
            y: 0,
            duration: 0.3,
            ease: "power1.out"
          }, index * 0.28);
        });
        timeline.to(signature, {
          autoAlpha: 1,
          y: 0,
          duration: 0.3,
          ease: "power1.out"
        });
        ScrollTrigger.create({
          trigger: story,
          animation: timeline,
          start: "top 75%",
          once: true,
          toggleActions: "play none none none"
        });
      }

      if (conditions.desktop && !conditions.compact && fields && fieldCards.length) {
        fields.classList.add("is-scroll-sequence");
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: fields,
            start: "top top",
            end: () => `+=${Math.max(window.innerHeight * 2.4, 1500)}`,
            pin: fields,
            pinSpacing: true,
            scrub: 0.65,
            anticipatePin: 1
          }
        });
        let position = 0;
        fieldCards.forEach((card, index) => {
          gsap.set(card, {
            autoAlpha: 0,
            y: 64,
            scale: 0.92,
            rotation: index % 2 === 0 ? -3 : 3
          });
          timeline.to(card, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: 0.55,
            ease: "power2.out"
          }, position);
          position += 0.78;
          timeline.to(card, {
            autoAlpha: 0,
            y: -48,
            scale: 0.93,
            duration: 0.32,
            ease: "power2.in"
          }, position);
          position += 0.38;
        });
      } else {
        fieldCards.forEach((card) => {
          gsap.fromTo(card, {
            autoAlpha: 0,
            y: 48
          }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.65,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 82%",
              toggleActions: "play none none reverse"
            }
          });
        });
      }

      if (principles && principleNotes.length) {
        if (conditions.desktop) {
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: principles,
              start: "top top",
              end: () => `+=${Math.max(window.innerHeight * 1.8, 1300)}`,
              pin: principles,
              pinSpacing: true,
              scrub: 0.6,
              anticipatePin: 1
            }
          });
          principleNotes.forEach((note, index) => {
            gsap.set(note, {
              autoAlpha: 0,
              y: 72,
              scale: 0.72,
              rotation: index % 2 === 0 ? -7 : 7,
              transformOrigin: "50% 80%"
            });
            timeline.to(note, {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              rotation: index % 2 === 0 ? -1.5 : 1.5,
              duration: 0.45,
              ease: "back.out(1.8)"
            }, index * 0.48);
          });
        } else {
          principleNotes.forEach((note, index) => {
            gsap.fromTo(note, {
              autoAlpha: 0,
              y: 54,
              rotation: index % 2 === 0 ? -5 : 5
            }, {
              autoAlpha: 1,
              y: 0,
              rotation: index % 2 === 0 ? -1.5 : 1.5,
              duration: 0.65,
              ease: "back.out(1.6)",
              scrollTrigger: {
                trigger: note,
                start: "top 84%",
                toggleActions: "play none none reverse"
              }
            });
          });
        }
      }

      contextCleanup.push(() => {
        stopAutoplay();
        fields?.classList.remove("is-scroll-sequence");
      });
      ScrollTrigger.refresh();
      return () => contextCleanup.forEach((cleanup) => cleanup());
    }
  );

  return () => {
    stopAutoplay();
    media.revert();
    gsap.killTweensOf(slides);
    previousButton?.removeEventListener("click", handlePrevious);
    nextButton?.removeEventListener("click", handleNext);
    autoplayButton?.removeEventListener("click", handleAutoplayToggle);
    fields?.classList.remove("is-scroll-sequence");
  };
}
