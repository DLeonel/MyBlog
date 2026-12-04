const SESSION_KEY = "sleydex.auth.session";
export const AUTH_SESSION_CHANGE_EVENT = "auth-session-change";

export function getAuthSession() {
  const storedSession = localStorage.getItem(SESSION_KEY);
  if (!storedSession) return null;

  const session = JSON.parse(storedSession);
  if (
    !session
    || typeof session.name !== "string"
    || !session.name.trim()
    || typeof session.email !== "string"
    || !session.email.trim()
  ) {
    throw new Error("A sessão guardada no navegador tem um formato inválido.");
  }

  return { name: session.name, email: session.email };
}

export function startAuthSession(email) {
  const normalizedEmail = email.trim().toLowerCase();
  const name = normalizedEmail
    .split("@")[0]
    .split(/[._+-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toLocaleUpperCase() + part.slice(1))
    .join(" ");
  const session = { name, email: normalizedEmail };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(AUTH_SESSION_CHANGE_EVENT));
  return session;
}

export function endAuthSession() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(AUTH_SESSION_CHANGE_EVENT));
}

window.addEventListener("storage", (event) => {
  if (event.key === SESSION_KEY || event.key === null) {
    window.dispatchEvent(new Event(AUTH_SESSION_CHANGE_EVENT));
  }
});
