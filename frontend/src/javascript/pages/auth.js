import { startAuthSession } from "../core/authSession.js";

const authAsset = (filename) => new URL(`../../assets/img/${filename}`, import.meta.url).href;
const verificationIllustration = (artwork) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640"><rect width="480" height="640" rx="32" fill="#eef2ff"/><circle cx="380" cy="120" r="92" fill="#c7d2fe"/><circle cx="92" cy="520" r="110" fill="#e0e7ff"/>${artwork}</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const authCarouselSlides = {
  login: [
    {
      src: authAsset("img0.jpg"),
      alt: "Retrato de Sleydex",
      caption: "Bom ter-te de volta."
    },
    {
      src: authAsset("img1.png"),
      alt: "Grupo de amigos reunidos",
      caption: "Continua ligado ao que te inspira."
    },
    {
      src: authAsset("img2.jpg"),
      alt: "Ilustração abstrata em tons azuis e violeta",
      caption: "Acede ao teu espaço pessoal."
    }
  ],
  signup: [
    {
      src: authAsset("img1.png"),
      alt: "Grupo de amigos reunidos",
      caption: "Faz parte desta comunidade."
    },
    {
      src: authAsset("img0.jpg"),
      alt: "Retrato de Sleydex",
      caption: "Cria o teu espaço pessoal."
    },
    {
      src: authAsset("img4.jpg"),
      alt: "Ilustração abstrata clara com formas fluidas",
      caption: "Começa um novo percurso."
    }
  ],
  verification: [
    {
      src: verificationIllustration('<rect x="98" y="188" width="284" height="220" rx="24" fill="#fff" stroke="#4f46e5" stroke-width="12"/><path d="m112 210 128 104 128-104" fill="none" stroke="#818cf8" stroke-linecap="round" stroke-linejoin="round" stroke-width="14"/><circle cx="342" cy="394" r="58" fill="#4f46e5"/><path d="m316 394 18 18 36-40" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="12"/>'),
      alt: "Ilustração de uma caixa de entrada com uma mensagem nova",
      caption: "Abre a caixa de entrada do teu email."
    },
    {
      src: verificationIllustration('<rect x="112" y="128" width="256" height="380" rx="24" fill="#fff" stroke="#4f46e5" stroke-width="12"/><path d="M168 198h144M168 246h104M168 328h144M168 376h120" stroke="#c7d2fe" stroke-linecap="round" stroke-width="16"/><rect x="168" y="286" width="144" height="24" rx="12" fill="#818cf8"/><circle cx="336" cy="184" r="14" fill="#ef4444"/>'),
      alt: "Ilustração de uma mensagem de confirmação aberta",
      caption: "Procura a mensagem de confirmação."
    },
    {
      src: verificationIllustration('<rect x="84" y="196" width="312" height="184" rx="24" fill="#fff" stroke="#4f46e5" stroke-width="12"/><g fill="#eef2ff" stroke="#818cf8" stroke-width="6"><rect x="112" y="236" width="36" height="56" rx="8"/><rect x="158" y="236" width="36" height="56" rx="8"/><rect x="204" y="236" width="36" height="56" rx="8"/><rect x="250" y="236" width="36" height="56" rx="8"/><rect x="296" y="236" width="36" height="56" rx="8"/><rect x="342" y="236" width="28" height="56" rx="8"/></g><circle cx="240" cy="442" r="54" fill="#4f46e5"/><path d="m214 442 18 18 36-40" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="12"/>'),
      alt: "Ilustração de um código de confirmação validado",
      caption: "Introduz os seis dígitos recebidos."
    }
  ]
};

/** Interações de interface para registo, verificação OTP e início de sessão.
 * A autenticação real (envio, validação e persistência) depende do backend/provedor.
 */
export function initAuthPages() {
  const cleanupCarousels = initAuthCarousels();
  initSignup();
  initLogin();
  initSharedAuthControls();
  updateCurrentYear();
  return cleanupCarousels;
}

function initAuthCarousels() {
  const cleanups = [];

  document.querySelectorAll("[data-auth-carousel]").forEach((carousel) => {
    const slides = authCarouselSlides[carousel.dataset.authCarousel];
    const image = carousel.querySelector("[data-carousel-image]");
    const caption = carousel.querySelector("[data-carousel-caption]");
    const position = carousel.querySelector("[data-carousel-position]");

    if (!slides || !image || !caption || !position) {
      console.error("Não foi possível inicializar o carrossel de autenticação.", carousel);
      return;
    }

    let activeSlide = 0;
    let gsap;
    let timeline;
    let rotationTimer;
    let destroyed = false;

    const showSlide = (index, animate = true) => {
      activeSlide = (index + slides.length) % slides.length;
      const slide = slides[activeSlide];
      position.textContent = `${activeSlide + 1} / ${slides.length}`;

      if (!gsap || !animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        timeline?.kill();
        image.src = slide.src;
        image.alt = slide.alt;
        caption.textContent = slide.caption;
        caption.setAttribute("aria-live", "polite");
        return;
      }

      timeline?.kill();
      caption.setAttribute("aria-live", "off");
      const previousText = caption.textContent;
      const eraseProgress = { value: previousText.length };
      const writeProgress = { value: 0 };

      timeline = gsap.timeline();
      if (previousText.length) {
        timeline.to(eraseProgress, {
          value: 0,
          duration: Math.min(0.65, previousText.length * 0.018),
          ease: "none",
          onUpdate: () => {
            caption.textContent = previousText.slice(0, Math.round(eraseProgress.value));
          }
        });
      }

      timeline.add(() => {
        if (destroyed) return;
        image.src = slide.src;
        image.alt = slide.alt;
        caption.textContent = "";
      });
      timeline.to(writeProgress, {
        value: slide.caption.length,
        duration: Math.max(0.4, slide.caption.length * 0.025),
        ease: "none",
        onUpdate: () => {
          caption.textContent = slide.caption.slice(0, Math.round(writeProgress.value));
        }
      });
      timeline.eventCallback("onComplete", () => {
        if (!destroyed) caption.setAttribute("aria-live", "polite");
      });
    };

    const resetRotation = () => {
      window.clearInterval(rotationTimer);
      rotationTimer = window.setInterval(() => showSlide(activeSlide + 1), 60_000);
    };

    const handleClick = (event) => {
      const button = event.target.closest("[data-carousel-step]");
      if (!button) return;

      if (button.dataset.carouselStep === "next") showSlide(activeSlide + 1);
      else if (button.dataset.carouselStep === "previous") showSlide(activeSlide - 1);
      else return;
      resetRotation();
    };

    const firstSlide = slides[activeSlide];
    image.src = firstSlide.src;
    image.alt = firstSlide.alt;
    caption.textContent = "";
    position.textContent = `1 / ${slides.length}`;
    carousel.addEventListener("click", handleClick);
    resetRotation();

    import("gsap")
      .then(({ gsap: gsapInstance }) => {
        if (destroyed) return;
        gsap = gsapInstance;
        showSlide(activeSlide);
      })
      .catch((error) => {
        console.error("Não foi possível carregar a animação do carrossel de autenticação.", error);
        if (!destroyed) showSlide(activeSlide, false);
      });

    cleanups.push(() => {
      destroyed = true;
      window.clearInterval(rotationTimer);
      timeline?.kill();
      carousel.removeEventListener("click", handleClick);
    });
  });

  return () => cleanups.forEach((cleanup) => cleanup());
}

function initSignup() {
  const form = document.querySelector("#signup-form");
  const verificationStep = document.querySelector("#verification-step");
  if (!form || !verificationStep) return;

  const emailInput = document.querySelector("#signup-email");
  const emailLabel = document.querySelector("#verification-email");
  const signupFeedback = document.querySelector("#signup-feedback");
  const verificationFeedback = document.querySelector("#verification-feedback");
  const verificationForm = document.querySelector("#verification-form");
  const otpInputs = [...document.querySelectorAll(".otp-input")];
  const backButton = document.querySelector("#back-to-signup");
  const resendButton = document.querySelector("#resend-code");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFeedback(signupFeedback);

    if (!form.reportValidity()) return;
    if (!emailInput || !emailInput.validity.valid) {
      showFeedback(signupFeedback, "Introduz um endereço de email válido.", "error");
      return;
    }

    emailLabel.textContent = emailInput.value.trim();
    form.closest(".auth-card")?.classList.add("is-hidden");
    form.closest(".auth-card")?.setAttribute("hidden", "");
    verificationStep.hidden = false;
    verificationStep.classList.remove("is-hidden");
    showFeedback(verificationFeedback, "Pré-visualização: nenhum código foi enviado. A ligação ao serviço de autenticação ainda está pendente.");
    otpInputs[0]?.focus();
  });

  backButton?.addEventListener("click", () => {
    verificationStep.hidden = true;
    verificationStep.classList.add("is-hidden");
    const signupCard = form.closest(".auth-card");
    signupCard?.removeAttribute("hidden");
    signupCard?.classList.remove("is-hidden");
    clearFeedback(verificationFeedback);
    emailInput?.focus();
  });

  otpInputs.forEach((input, index) => {
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(-1);
      if (input.value && index < otpInputs.length - 1) otpInputs[index + 1].focus();
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "Backspace" && !input.value && index > 0) {
        otpInputs[index - 1].value = "";
        otpInputs[index - 1].focus();
      } else if (event.key === "ArrowLeft" && index > 0) {
        otpInputs[index - 1].focus();
      } else if (event.key === "ArrowRight" && index < otpInputs.length - 1) {
        otpInputs[index + 1].focus();
      }
    });

    input.addEventListener("paste", (event) => {
      const pasted = event.clipboardData?.getData("text")?.replace(/\D/g, "").slice(0, otpInputs.length);
      if (!pasted) return;
      event.preventDefault();
      pasted.split("").forEach((digit, digitIndex) => {
        if (otpInputs[digitIndex]) otpInputs[digitIndex].value = digit;
      });
      otpInputs[Math.min(pasted.length, otpInputs.length) - 1]?.focus();
    });
  });

  verificationForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const code = otpInputs.map((input) => input.value).join("");
    if (code.length !== otpInputs.length) {
      showFeedback(verificationFeedback, "Preenche os seis dígitos do código.", "error");
      otpInputs.find((input) => !input.value)?.focus();
      return;
    }
    showFeedback(verificationFeedback, "A validação deste código ainda não está ligada ao serviço de autenticação.", "error");
  });

  resendButton?.addEventListener("click", () => {
    showFeedback(verificationFeedback, "O reenvio ficará disponível quando o serviço de email/autenticação estiver configurado.");
  });
}

function initLogin() {
  const form = document.querySelector("#login-form");
  if (!form) return;

  const feedback = document.querySelector("#login-feedback");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFeedback(feedback);
    if (!form.reportValidity()) return;
    const email = document.querySelector("#login-email");
    if (!email || !email.validity.valid) return;

    startAuthSession(email.value);
    showFeedback(feedback, "Sessão de demonstração iniciada neste navegador.", "success");
  });

  document.querySelector("#forgot-password")?.addEventListener("click", (event) => {
    event.preventDefault();
    showFeedback(feedback, "A recuperação de palavra-passe será disponibilizada após a integração de autenticação.");
  });
}

function initSharedAuthControls() {
  document.querySelectorAll("[data-password-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      if (!input) return;
      const shouldShow = input.type === "password";
      input.type = shouldShow ? "text" : "password";
      button.setAttribute("aria-pressed", String(shouldShow));
      button.setAttribute("aria-label", shouldShow ? "Ocultar palavra-passe" : "Mostrar palavra-passe");
      const icon = button.querySelector("i");
      if (icon) icon.className = shouldShow ? "bi bi-eye-slash" : "bi bi-eye";
    });
  });

  document.querySelectorAll("[data-auth-provider]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".auth-card");
      let feedback = card?.querySelector(".form-feedback");
      if (!feedback && card) {
        feedback = document.createElement("p");
        feedback.className = "form-feedback";
        feedback.setAttribute("role", "status");
        feedback.setAttribute("aria-live", "polite");
        button.closest(".social-auth")?.after(feedback);
      }
      showFeedback(feedback, `A autenticação com ${button.dataset.authProvider} ainda não está configurada.`);
    });
  });
}

function showFeedback(element, message, state = "info") {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("is-error", state === "error");
  element.classList.toggle("is-success", state === "success");
}

function clearFeedback(element) {
  if (!element) return;
  element.textContent = "";
  element.classList.remove("is-error", "is-success");
}

function updateCurrentYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = year;
  });
}
