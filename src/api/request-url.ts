import { AsyncLocalStorage } from "node:async_hooks";

// URL de la petición en curso, para lo que no recibe el Request (authOrigin).
const store = new AsyncLocalStorage<string>();

export const withRequestUrl = <T>(url: string, fn: () => T): T =>
  store.run(url, fn);

export const currentRequestUrl = (): string | undefined => store.getStore();
