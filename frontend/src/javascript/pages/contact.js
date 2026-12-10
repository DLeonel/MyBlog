/** Interações exclusivas da página Fale comigo. */
export function initContactPage() {
  const form = document.querySelector("[data-contact-form]");
  const status = document.querySelector("#contact-form-status");

  // Os endereços reais são configurados aqui no HTML pelo painel administrativo.
  document.querySelectorAll("[data-contact-link]").forEach((link) => {
    const destination = link.dataset.contactUrl?.trim();
    if (!destination) return;

    try {
      const url = new URL(destination);
      if (url.protocol !== "https:" && url.protocol !== "http:") return;
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.removeAttribute("aria-disabled");
      link.removeAttribute("tabindex");
    } catch {
      // Mantém o canal indisponível enquanto o endereço não for válido.
    }
  });

  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const recipient = form.dataset.contactEmail?.trim();
    if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      if (status) status.textContent = "O formulário está preparado, mas o endereço de email de destino ainda não foi configurado.";
      return;
    }

    const formData = new FormData(form);
    const senderName = String(formData.get("name") || "").trim();
    const senderEmail = String(formData.get("email") || "").trim();
    const subject = String(formData.get("subject") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const body = `Nome: ${senderName}\nEmail: ${senderEmail}\n\n${message}`;
    const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    if (status) status.textContent = "A abrir a aplicação de email para concluíres o envio.";
    window.location.href = mailto;
  });
}
