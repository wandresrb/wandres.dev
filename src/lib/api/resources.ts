import { reviewDueSchema, type ReviewDue } from "@lib/contract/index";
import {
  createEffect,
  createRoot,
  createSignal,
  onSettled,
  runWithOwner,
  untrack,
} from "solid-js";
import { sharedConfig } from "solid-js/internal";
import { isServer } from "@solidjs/web";
import { publishedAccount } from "../account";
import { achievementsSchema, type Achievements } from "../achievements-schema";
import { apiFetch } from "./client";
import { subscribeLive } from "./live";

export type ApiResult<T> =
  { status: "ok"; data: T } | { status: "signed_out" } | { status: "error" };
export type ApiStatus = "loading" | ApiResult<unknown>["status"];

const [tick, setTick] = createSignal(0);
const [active, setActive] = createSignal(false);
const clears = new Set<() => void>();

export const reloadApi = () => setTick((n) => n + 1);

export const apiActive = active;
export const apiTick = tick;

export function resetApi() {
  for (const clear of clears) clear();
  reloadApi();
}

const timers = new Map<string, ReturnType<typeof setTimeout>>();

function refreshAt(key: string, time?: number, min = 0) {
  clearTimeout(timers.get(key));
  timers.delete(key);
  if (time === undefined) return;
  const wait = Math.min(2147483647, Math.max(min, time - Date.now()));
  timers.set(key, setTimeout(reloadApi, wait));
}

async function settle<T>(
  load: () => Promise<T | null>,
  previous: ApiResult<T> | undefined,
): Promise<ApiResult<T>> {
  try {
    const data = await load();
    if (data === null) return { status: "signed_out" };
    return { status: "ok", data };
  } catch {
    return previous?.status === "ok" ? previous : { status: "error" };
  }
}

function shared<T>(
  load: (previous: ApiResult<T> | undefined) => Promise<T | null>,
  reset?: () => void,
): Shared<T> {
  let read: (() => ApiResult<T> | undefined) | undefined;
  let seeded: ApiResult<T> | undefined;
  const resource = () => {
    if (!read) {
      const context = sharedConfig.context;
      delete sharedConfig.context;
      try {
        read = runWithOwner(null, () =>
          createRoot(() => {
            const [result, setResult] = createSignal<
              ApiResult<T> | undefined
            >(seeded);
            let skip = seeded !== undefined;
            let request = 0;
            clears.add(() => {
              request++;
              reset?.();
              setResult(undefined);
            });
            createEffect(
              () => {
                if (!active()) return false;
                tick();
                return true;
              },
              (on) => {
                if (!on) return;
                if (skip) {
                  skip = false;
                  return;
                }
                const id = ++request;
                const previous = untrack(result);
                void settle(() => load(previous), previous).then((next) => {
                  if (id === request) setResult(() => next);
                });
              },
            );
            return result;
          }),
        );
      } finally {
        if (context) sharedConfig.context = context;
        else delete sharedConfig.context;
      }
    }
    return read();
  };
  resource.seed = (data: T) => {
    if (!isServer && !read) seeded = { status: "ok", data };
  };
  return resource;
}

export interface Shared<T> {
  (): ApiResult<T> | undefined;
  seed(data: T): void;
}

export const reviewQueue = shared<ReviewDue>(
  async () => {
    const queue = await apiFetch("/api/review/due", reviewDueSchema);
    const next = queue?.upcoming[0]?.due;
    refreshAt("review", next ? Date.parse(next) + 100 : undefined, 1_000);
    return queue;
  },
  () => refreshAt("review"),
);

export const achievements = shared<Achievements>(
  async () => {
    const value = await apiFetch("/api/achievements", achievementsSchema);
    refreshAt(
      "day",
      value?.constancy.zone
        ? Date.parse(value.constancy.refreshAt) + 100
        : undefined,
      60_000,
    );
    return value;
  },
  () => refreshAt("day"),
);

let started = false;

export function startApi() {
  if (started || !publishedAccount()) return;
  started = true;
  setActive(true);
  let last = 0;
  const refresh = () => {
    if (Date.now() - last < 1_000) return;
    last = Date.now();
    reloadApi();
  };
  window.addEventListener("focus", refresh);
  window.addEventListener("online", refresh);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refresh();
  });
  runWithOwner(null, () =>
    createRoot(() => {
      createEffect(
        () => undefined,
        () => subscribeLive(reloadApi),
      );
    }),
  );
}

export function combineStatus(
  ...results: (ApiResult<unknown> | undefined)[]
): ApiStatus {
  for (const status of ["error", "signed_out"] as const)
    if (results.some((r) => r?.status === status)) return status;
  return results.every((r) => r?.status === "ok") ? "ok" : "loading";
}

export function useApi<T>(resource: () => ApiResult<T> | undefined) {
  const [mounted, setMounted] = createSignal(false);
  onSettled(() => {
    startApi();
    setMounted(true);
  });
  const result = () => (mounted() ? resource() : undefined);
  return {
    result,
    status: (): ApiStatus => combineStatus(result()),
    data: (): T | undefined => {
      const value = result();
      return value?.status === "ok" ? value.data : undefined;
    },
    reload: reloadApi,
  };
}
