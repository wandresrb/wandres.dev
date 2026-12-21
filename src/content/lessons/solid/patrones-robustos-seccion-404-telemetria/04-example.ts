export class HttpError extends Error {
  constructor(readonly status: number, readonly url: string) {
    super(`HTTP ${status} en ${url}`);
    this.name = "HttpError";
  }
}
export class NetworkError extends Error {
  constructor(readonly causa: unknown) {
    super("Fallo de red");
    this.name = "NetworkError";
  }
}

export async function pedir<T>(url: string, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { signal });
  } catch (e) {
    throw new NetworkError(e);              // fetch solo rechaza por fallo de red
  }
  if (!res.ok) throw new HttpError(res.status, url); // el 404 y el 500 no rechazan solos
  return res.json() as Promise<T>;
}
