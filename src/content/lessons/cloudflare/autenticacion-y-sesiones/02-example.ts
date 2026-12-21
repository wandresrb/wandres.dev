const enc = new TextEncoder();

async function clave(secreto: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secreto),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function firmar(valor: string, secreto: string): Promise<string> {
  const firma = await crypto.subtle.sign("HMAC", await clave(secreto), enc.encode(valor));
  const b64 = btoa(String.fromCharCode(...new Uint8Array(firma)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `${valor}.${b64}`;
}

export async function verificar(cookie: string, secreto: string): Promise<string | null> {
  const corte = cookie.lastIndexOf(".");
  if (corte <= 0) return null;
  const valor = cookie.slice(0, corte);
  const b64 = cookie.slice(corte + 1).replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const ok = await crypto.subtle.verify("HMAC", await clave(secreto), bytes, enc.encode(valor));
  return ok ? valor : null;
}
