const LIMITE = 1 << 20;                 // un megabyte pendiente como techo
canal.bufferedAmountLowThreshold = 256 * 1024;

async function enviarConControl(canal, mensajes) {
  for (const m of mensajes) {
    if (canal.bufferedAmount > LIMITE) {
      await new Promise((r) =>
        canal.addEventListener("bufferedamountlow", r, { once: true }));
    }
    canal.send(m);
  }
}
