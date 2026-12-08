export const STUDY_HOME = "/study";
export const REVIEW = "/review";
export const PROGRESS = "/progress";
export const PRACTICE = "/practice";

const ACCOUNT_PAGES = [REVIEW, PROGRESS, PRACTICE];

export function isAccountPage(pathname: string): boolean {
  const path =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return ACCOUNT_PAGES.includes(path);
}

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
