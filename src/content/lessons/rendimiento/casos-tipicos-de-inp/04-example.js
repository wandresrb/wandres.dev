const acordeon = document.querySelector('#acordeon');

acordeon.addEventListener('click', async (e) => {
  const cabecera = e.target.closest('[data-acordeon-cabecera]');
  if (!cabecera) return;

  const panel = document.getElementById(cabecera.getAttribute('aria-controls'));
  const abierto = cabecera.getAttribute('aria-expanded') === 'true';

  // 1. RESPUESTA VISUAL: el estado del control cambia ya, sin tocar el contenido
  cabecera.setAttribute('aria-expanded', String(!abierto));
  panel.hidden = abierto;

  if (abierto) return;                       // cerrar no cuesta nada

  // 2. Si el contenido ya se construyo, no hay mas que hacer
  if (panel.dataset.cargado === 'si') return;

  panel.dataset.estado = 'cargando';
  await ceder();                             // el panel vacio ya esta pintado

  // 3. Ahora, fuera de la interaccion medida, construir el contenido
  const { montar } = await import(`./paneles/${panel.dataset.modulo}.js`);
  await montar(panel);
  panel.dataset.cargado = 'si';
  delete panel.dataset.estado;
});
