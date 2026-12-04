/** Interações exclusivas da página Fale comigo. */
export function initContactPage() {
  const tabs = [...document.querySelectorAll("[data-contact-tab]")];
  const panels = [...document.querySelectorAll("[data-contact-panel]")];
  const form = document.querySelector("[data-contact-form]");
  const status = document.querySelector("#contact-form-status");

  if (tabs.length && panels.length) {
    const activateTab = (name, moveFocus = false) => {
      tabs.forEach((tab) => {
        const active = tab.dataset.contactTab === name;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        if (active && moveFocus) tab.focus();
      });

      panels.forEach((panel) => {
        const active = panel.dataset.contactPanel === name;
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
      });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab.dataset.contactTab));
      tab.addEventListener("keydown", (event) => {
        let nextIndex = index;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (event.key === "ArrowUp" || event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = tabs.length - 1;
        else return;
        event.preventDefault();
        activateTab(tabs[nextIndex].dataset.contactTab, true);
      });
    });
  }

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
      const hint = document.querySelector(`[data-contact-hint="${link.dataset.contactLink}"]`);
      if (hint) hint.hidden = true;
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
