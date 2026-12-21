const LIMITE = 2048;
if (Buffer.byteLength(listo) > LIMITE) {
  console.warn(`${nombre}: ${Buffer.byteLength(listo)} bytes, revisar`);
}
