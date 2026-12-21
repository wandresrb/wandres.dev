// actualizacion.js, en la pagina
export async function vigilarActualizaciones(alHaberVersionNueva) {
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return;

  // Evita el bucle de recargas si algo falla.
  let recargando = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (recargando) return;
    recargando = true;
    window.location.reload();
  });

  const proponer = (sw) => alHaberVersionNueva(() =>
    sw.postMessage({ tipo: 'ACTIVAR_YA' })
  );

  // Ya habia una esperando cuando cargamos.
  if (reg.waiting) proponer(reg.waiting);

  // O aparece una mientras la pagina esta abierta.
  reg.addEventListener('updatefound', () => {
    const nuevo = reg.installing;
    if (!nuevo) return;
    nuevo.addEventListener('statechange', () => {
      // installed con controlador presente significa que esta en espera.
      if (nuevo.state === 'installed' && navigator.serviceWorker.controller) {
        proponer(nuevo);
      }
    });
  });

  // Buscar version nueva cada media hora en sesiones largas.
  setInterval(() => reg.update(), 30 * 60 * 1000);
}
