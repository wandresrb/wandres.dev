export const STUDY_HOME = "/study";
export function signInHref(returnTo: string): string {
  return `/sign-in?${new URLSearchParams({ returnTo })}`;
}

export function safeReturnTo(raw: string | null, origin: string): string {
  const fallback = new URL(STUDY_HOME, origin).href;
  if (!raw || raw.includes("\\") || hasControlChar(raw)) return fallback;
  try {
    const url = new URL(raw, origin);
    return url.origin === origin ? url.href : fallback;
  } catch {
    return fallback;
  }
}

function hasControlChar(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}
