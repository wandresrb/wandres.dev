// firma.ts — HMAC-SHA256 con la Web Crypto API
const clave = await crypto.subtle.importKey(
  'raw',
  new TextEncoder().encode(process.env.COOKIE_SECRET),
  { name: 'HMAC', hash: 'SHA-256' },
  false,
  ['sign'],
);
const hex = (b: ArrayBuffer) =>
  [...new Uint8Array(b)].map((n) => n.toString(16).padStart(2, '0')).join('');

export async function firmar(valor: string): Promise<string> {
  const f = await crypto.subtle.sign('HMAC', clave, new TextEncoder().encode(valor));
  return `${valor}.${hex(f)}`;              // el valor y su firma, unidos
}

export async function verificar(firmado: string): Promise<string | null> {
  const i = firmado.lastIndexOf('.');
  const valor = firmado.slice(0, i);
  return (await firmar(valor)) === firmado ? valor : null; // firma no valida -> null
}
