/** Interações de interface para registo, verificação OTP e início de sessão.
 * A autenticação real (envio, validação e persistência) depende do backend/provedor.
 */
export function initAuthPages() {
  initSignup();
  initLogin();
  initSharedAuthControls();
  updateCurrentYear();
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
    showFeedback(feedback, "A autenticação ainda não está ligada a um servidor. Os dados não foram enviados.", "error");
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
