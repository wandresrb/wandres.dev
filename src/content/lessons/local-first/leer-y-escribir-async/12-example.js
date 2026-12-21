// Leer por trozos: nunca hay más de un fragmento vivo.
const lector = (await h.getFile()).stream().getReader();
let leidos = 0;
while (true) {
  const { done, value } = await lector.read();
  if (done) break;
  leidos += value.byteLength;   // value es un Uint8Array
}
