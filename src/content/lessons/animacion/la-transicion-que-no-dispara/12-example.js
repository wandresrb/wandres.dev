// Espera un evento de cambio de estilo sin forzarlo.
const dosFrames = () =>
  new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function mostrar(aviso) {
  document.body.append(aviso);
  await dosFrames();
  aviso.classList.add('visible');
}
