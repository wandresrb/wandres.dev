export function watchAppLaunch(
  onFallback: () => void,
  browser: Window = window,
  page: Document = document,
) {
  let suspended = false;
  let stopped = false;
  const stop = () => {
    stopped = true;
    browser.clearTimeout(timer);
    page.removeEventListener("visibilitychange", onVisibility);
    browser.removeEventListener("pagehide", stop);
    browser.removeEventListener("blur", suspend);
    browser.removeEventListener("focus", onReturn);
  };
  const offer = () => {
    if (stopped) return;
    stop();
    onFallback();
  };
  const suspend = () => {
    suspended = true;
    browser.clearTimeout(timer);
  };
  const onReturn = () => {
    if (suspended && !page.hidden) offer();
  };
  const onVisibility = () => {
    if (page.hidden) suspend();
    else onReturn();
  };
  const timer = browser.setTimeout(offer, 1800);
  page.addEventListener("visibilitychange", onVisibility);
  browser.addEventListener("pagehide", stop);
  browser.addEventListener("blur", suspend);
  browser.addEventListener("focus", onReturn);
  return stop;
}
