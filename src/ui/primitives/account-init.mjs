export const ACCOUNT_INIT = `try {
  const root = document.documentElement;
  const match = document.cookie.match(/(?:^|;\\s*)wd_account=([^;]+)/);
  const hint = match && JSON.parse(decodeURIComponent(match[1]));
  if (hint && typeof hint.i === "string" && hint.i) {
    root.dataset.account = "";
    if (location.pathname === "/") {
      location.replace("/study" + location.search + location.hash);
    }
    const label = String(hint.n || hint.e || "?");
    root.style.setProperty("--account-initial", JSON.stringify(label.charAt(0).toUpperCase()));
    const cache = JSON.parse(sessionStorage.getItem("wd_header") || "null");
    if (cache && cache.a === hint.i) {
      if (cache.s > 0) root.dataset.streak = "";
      if (cache.s > 0 && cache.t) root.dataset.streakToday = "";
      if (cache.d > 0) root.dataset.due = "";
      root.style.setProperty("--header-streak", JSON.stringify(String(cache.s)));
      root.style.setProperty("--header-due", JSON.stringify(String(cache.d)));
    }
  }
} catch {}`;
