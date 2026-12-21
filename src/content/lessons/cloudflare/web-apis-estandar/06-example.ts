async function firmaValida(clave: CryptoKey, firma: ArrayBuffer, cuerpo: string) {
  const datos = new TextEncoder().encode(cuerpo);
  return crypto.subtle.verify("HMAC", clave, firma, datos);
}
