// Patron de respuesta inmediata: pintar primero, trabajar despues
async function alPulsar(evento) {
  const boton = evento.currentTarget;

  // 1. Feedback inmediato. Barato y sincrono: entra en este mismo fotograma.
  boton.setAttribute('aria-busy', 'true');
  boton.disabled = true;

  // 2. Ceder el control para que el navegador pinte ese cambio ahora.
  await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));

  // 3. Trabajo pesado, ya con la interfaz respondiendo.
  const datos = await calcularAlgoCaro();
  pintarResultado(datos);

  boton.removeAttribute('aria-busy');
  boton.disabled = false;
}

function calcularAlgoCaro() {
  return new Promise(r => {
    const t = performance.now();
    while (performance.now() - t < 120) {}
    r({ resultado: 'listo' });
  });
}
function pintarResultado(d) { console.log('Pintado:', d); }

document.body.addEventListener('click', e => {
  if (e.target.matches('button[data-demo]')) alPulsar(e);
});
document.body.insertAdjacentHTML('beforeend', '<button data-demo>Probar</button>');
