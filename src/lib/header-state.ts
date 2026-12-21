import { createEffect, createRoot, untrack } from "solid-js";
import { publishedAccount } from "./account";
import {
  applyHeaderCache,
  isFresh,
  readHeaderCache,
  writeHeaderCache,
  type HeaderCache,
} from "./account-hint";
import {
  achievements,
  apiActive,
  apiTick,
  reviewQueue,
  startApi,
} from "./api/resources";
import type { Achievements } from "./achievements-schema";
import type { ReviewDue } from "@lib/contract/index";

export function streakOf(value: Achievements): { s: number; t: boolean } {
  const c = value.constancy;
  if (!c.zone) return { s: 0, t: false };
  return { s: c.current, t: c.days.some((day) => day.date === c.today) };
}

export const dueOf = (queue: ReviewDue) => queue.due.length;

const storage = () => {
  try {
    return sessionStorage;
  } catch {
    return undefined;
  }
};

export function startHeaderState() {
  const account = publishedAccount();
  if (!account) return;
  const root = document.documentElement;
  const firstTick = untrack(apiTick);
  let cache = readHeaderCache(storage(), account);
  const fresh = () => isFresh(cache, Date.now());
  if (!fresh()) startApi();
  const wake = () => {
    if (document.visibilityState === "visible" && !fresh()) startApi();
  };
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("focus", wake);

  createRoot(() => {
    createEffect(
      () => {
        if (!apiActive()) return undefined;
        const reloaded = apiTick() !== firstTick;
        if (!reloaded && untrack(fresh)) return undefined;
        return { streak: achievements(), queue: reviewQueue() };
      },
      (value) => {
        if (!value) return;
        const { streak, queue } = value;
        if (streak?.status !== "ok" && queue?.status !== "ok") return;
        const next: HeaderCache = {
          a: account,
          s: cache?.s ?? 0,
          t: cache?.t ?? false,
          d: cache?.d ?? 0,
          at: cache?.at ?? 0,
        };
        if (streak?.status === "ok")
          Object.assign(next, streakOf(streak.data));
        if (queue?.status === "ok") next.d = dueOf(queue.data);
        if (streak?.status === "ok" && queue?.status === "ok")
          next.at = Date.now();
        cache = next;
        writeHeaderCache(storage(), next);
        applyHeaderCache(root, next);
        labelStreak(next);
      },
    );
  });
  if (cache) labelStreak(cache);
}

function labelStreak(cache: HeaderCache) {
  const link = document.querySelector<HTMLElement>("[data-header-streak]");
  if (!link) return;
  const days = cache.s === 1 ? "día" : "días";
  link.setAttribute(
    "aria-label",
    `Racha: ${cache.s} ${days}.${cache.t ? " Hoy ya estudiaste." : ""}`,
  );
}
