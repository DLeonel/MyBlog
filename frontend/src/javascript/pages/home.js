/** Interações exclusivas da página inicial. */
export function initHomePage() {
  const storiesList = document.querySelector("#stories-list");
  const overlay = document.querySelector("#story-overlay");
  const main = document.querySelector("#main-content");
  const header = document.querySelector("#site-header");
  const viewer = document.querySelector("#story-viewer");
  const viewerImage = document.querySelector("#story-image");
  const closeButton = document.querySelector("#story-close");

  if (!storiesList || !overlay || !viewer || !viewerImage) return;

  const closeStory = () => {
    viewer.classList.add("is-hidden");
    overlay.classList.add("is-hidden");
    main?.classList.remove("is-hidden");
    header?.classList.remove("is-hidden");
    document.body.classList.remove("story-is-open");
    document.body.style.overflow = "";
    storiesList.querySelector("[aria-current='true']")?.removeAttribute("aria-current");
    viewerImage.removeAttribute("src");
  };

  const openStory = (image) => {
    storiesList.querySelector("[aria-current='true']")?.removeAttribute("aria-current");
    image.setAttribute("aria-current", "true");
    viewerImage.src = image.currentSrc || image.src;
    viewerImage.alt = image.alt || "Imagem da história selecionada";
    viewer.classList.remove("is-hidden");
    overlay.classList.remove("is-hidden");
    main?.classList.add("is-hidden");
    header?.classList.add("is-hidden");
    document.body.classList.add("story-is-open");
    document.body.style.overflow = "hidden";
  };

  storiesList.addEventListener("click", (event) => {
    const trigger = event.target.closest(".story-trigger");
    const image = trigger?.querySelector("img[data-story-image]");
    if (image) openStory(image);
  });

  overlay.addEventListener("click", closeStory);
  closeButton?.addEventListener("click", closeStory);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !viewer.classList.contains("is-hidden")) closeStory();
  });
}
