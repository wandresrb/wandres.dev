import { expect, test } from "bun:test";
import { watchAppLaunch } from "./app-launch";

function environment() {
  let pending: (() => void) | undefined;
  const browser = Object.assign(new EventTarget(), {
    setTimeout(callback: () => void) {
      pending = callback;
      return 1;
    },
    clearTimeout() {
      pending = undefined;
    },
  });
  const page = Object.assign(new EventTarget(), { hidden: false });
  let offers = 0;
  const stop = watchAppLaunch(
    () => offers++,
    browser as unknown as Window,
    page as unknown as Document,
  );
  return { browser, page, stop, fire: () => pending?.(), offers: () => offers };
}

test("offers download when the page stays active and cleans up after firing", () => {
  const e = environment();
  e.fire();
  expect(e.offers()).toBe(1);
  e.fire();
  expect(e.offers()).toBe(1);
});

test.each(["blur", "pagehide", "hidden", "cleanup"])(
  "does not offer download before returning from %s",
  (event) => {
    const e = environment();
    if (event === "cleanup") e.stop();
    else if (event === "hidden") {
      e.page.hidden = true;
      e.page.dispatchEvent(new Event("visibilitychange"));
    } else e.browser.dispatchEvent(new Event(event));
    e.fire();
    expect(e.offers()).toBe(0);
  },
);

test("a visible visibilitychange keeps the fallback available", () => {
  const e = environment();
  e.page.dispatchEvent(new Event("visibilitychange"));
  e.fire();
  expect(e.offers()).toBe(1);
});

test("offers download on focus after the app handoff blurs the browser", () => {
  const e = environment();
  e.browser.dispatchEvent(new Event("blur"));
  e.fire();
  expect(e.offers()).toBe(0);
  e.browser.dispatchEvent(new Event("focus"));
  expect(e.offers()).toBe(1);
  e.browser.dispatchEvent(new Event("focus"));
  e.fire();
  expect(e.offers()).toBe(1);
});

test("offers download when a hidden page becomes visible again", () => {
  const e = environment();
  e.page.hidden = true;
  e.page.dispatchEvent(new Event("visibilitychange"));
  e.browser.dispatchEvent(new Event("focus"));
  e.fire();
  expect(e.offers()).toBe(0);
  e.page.hidden = false;
  e.page.dispatchEvent(new Event("visibilitychange"));
  expect(e.offers()).toBe(1);
});

test.each(["pagehide", "cleanup"])(
  "a suspended launch does not offer download after %s",
  (event) => {
    const e = environment();
    e.browser.dispatchEvent(new Event("blur"));
    if (event === "cleanup") e.stop();
    else e.browser.dispatchEvent(new Event(event));
    e.browser.dispatchEvent(new Event("focus"));
    e.page.dispatchEvent(new Event("visibilitychange"));
    e.fire();
    expect(e.offers()).toBe(0);
  },
);
