export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Stored with each account, so we can say which terms were accepted. */
export const TERMS_VERSION = "2026-12-01";

/** Only same-origin paths, never a protocol-relative or absolute URL. */
export function safeNext(value: unknown, fallback = "/account"): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

export const AUTH_ERRORS: Record<string, string> = {
  email: "That email address does not look right.",
  password: "Passwords are at least six characters.",
  "password-weak": "Use at least eight characters.",
  name: "Please tell us your full name.",
  location: "Please tell us the city and state you are in.",
  terms: "Please accept the Privacy Policy and the Website Terms first.",
  credentials: "That email and password do not match an account.",
  unconfirmed: "Please confirm your email first — the link is in your inbox.",
  unconfigured: "Accounts are not connected yet. Add the Supabase keys to enable them.",
  other: "That did not work. Try again in a moment.",
};

export function messageForError(code: string | undefined): string | undefined {
  return code ? (AUTH_ERRORS[code] ?? AUTH_ERRORS.other) : undefined;
}
