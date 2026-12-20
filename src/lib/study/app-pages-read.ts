import type { AppPages } from "./app-pages";

interface Assets {
  fetch(input: URL): Promise<Response>;
}

async function leerAsset(url: URL): Promise<Response> {
  const { runtimeEnv } = await import("@api/env");
  const assets = (runtimeEnv() as unknown as { ASSETS?: Assets }).ASSETS;
  return assets ? assets.fetch(url) : fetch(url);
}

export async function readAsset<T>(path: string, base: URL): Promise<T> {
  const response = await leerAsset(new URL(path, base));
  if (!response.ok) throw new Error(`${path} ${response.status}`);
  return response.json() as Promise<T>;
}

export const readAppPages = (base: URL) =>
  readAsset<AppPages>("/app-pages.json", base);
