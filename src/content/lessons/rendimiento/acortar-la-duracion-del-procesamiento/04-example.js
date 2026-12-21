import { ceder } from './planificacion.js';

filtro.addEventListener('change', async (e) => {
  const valor = e.target.value;

  // 1. RESPUESTA VISUAL: sincrona, minima, antes de cualquier cesion
  lista.dataset.estado = 'filtrando';
  contador.textContent = '…';

  // 2. Ceder: el navegador pinta la respuesta visual AHORA
  await ceder();

  // 3. TRABAJO ESENCIAL: ya fuera de la interaccion medida
  const resultado = filtrarYOrdenar(productos, valor);
  renderizarLista(resultado);
  contador.textContent = String(resultado.length);
  delete lista.dataset.estado;

  // 4. TRABAJO DIFERIBLE: con prioridad baja, sin prisa
  programar(() => {
    analitica.evento('filtro_cambiado', { valor });
    localStorage.setItem('ultimoFiltro', valor);
    precargarSiguientePagina(resultado);
  }, { priority: 'background' });
});
