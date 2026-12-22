export const ACCOUNT_HINT = "wd_account";
export const HEADER_CACHE = "wd_header";
export const HEADER_TTL = 5 * 60 * 1000;

export interface AccountHint {
  id: string;
  name: string;
  email: string;
  admin: boolean;
}

export function readAccountHint(cookie: string): AccountHint | undefined {
  const match = cookie.match(/(?:^|;\s*)wd_account=([^;]+)/);
  if (!match) return undefined;
  try {
    const value = JSON.parse(decodeURIComponent(match[1]!)) as {
      i?: unknown;
      n?: unknown;
      e?: unknown;
      a?: unknown;
    };
    if (typeof value.i !== "string" || !value.i) return undefined;
    const email = typeof value.e === "string" ? value.e : "";
    const name = typeof value.n === "string" && value.n ? value.n : email;
    return { id: value.i, name, email, admin: value.a === 1 };
  } catch {
    return undefined;
  }
}

export interface HeaderCache {
  a: string;
  s: number;
  t: boolean;
  d: number;
  at: number;
}

export function readHeaderCache(
  storage: Pick<Storage, "getItem"> | undefined,
  account: string,
): HeaderCache | undefined {
  try {
    const value = JSON.parse(
      storage?.getItem(HEADER_CACHE) ?? "null",
    ) as HeaderCache | null;
    return value?.a === account ? value : undefined;
  } catch {
    return undefined;
  }
}

export const isFresh = (cache: HeaderCache | undefined, now: number) =>
  !!cache && now - cache.at < HEADER_TTL;

export function writeHeaderCache(
  storage: Pick<Storage, "setItem"> | undefined,
  cache: HeaderCache,
) {
  try {
    storage?.setItem(HEADER_CACHE, JSON.stringify(cache));
  } catch {}
}

export const cssString = (text: string) => JSON.stringify(text);

export function applyHeaderCache(root: HTMLElement, cache: HeaderCache) {
  toggle(root, "streak", cache.s > 0);
  toggle(root, "streakToday", cache.s > 0 && cache.t);
  toggle(root, "due", cache.d > 0);
  root.style.setProperty("--header-streak", cssString(String(cache.s)));
  root.style.setProperty("--header-due", cssString(String(cache.d)));
}

function toggle(root: HTMLElement, key: string, on: boolean) {
  if (on) root.dataset[key] = "";
  else delete root.dataset[key];
}

export function clearAccountHint() {
  document.cookie = `${ACCOUNT_HINT}=; Path=/; Max-Age=0; SameSite=Lax`;
  try {
    sessionStorage.removeItem(HEADER_CACHE);
  } catch {}
  const root = document.documentElement;
  for (const key of ["account", "streak", "streakToday", "due"])
    delete root.dataset[key];
}
