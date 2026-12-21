import type { ZodType } from "zod";
import { forgetAccount } from "../account";

async function enviar({
  path,
  init,
}: {
  path: string;
  init: RequestInit;
}): Promise<Response> {
  const response = await fetch(path, {
    ...init,
    credentials: "include",
    signal: init.signal ?? AbortSignal.timeout(10_000),
  });
  if (response.status === 401) forgetAccount();
  return response;
}

export async function apiFetch<T>(
  path: string,
  schema: ZodType<T>,
  init: RequestInit = {},
): Promise<T | null> {
  const response = await enviar({ path, init });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  const parsed = schema.safeParse(await response.json());
  if (!parsed.success) throw new Error(`${path}: respuesta inválida`);
  return parsed.data;
}

export async function apiSend(
  path: string,
  body: unknown,
  init?: RequestInit,
): Promise<Response> {
  return enviar({
    path,
    init: {
      method: "POST",
      ...init,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  });
}
