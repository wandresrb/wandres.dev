import { ceder } from './planificacion.js';

const campo = document.querySelector('#buscar');
const lista = document.querySelector('#resultados');
const contador = document.querySelector('#contador');

let generacion = 0;

campo.addEventListener('input', async (e) => {
  const consulta = e.target.value.trim().toLowerCase();
  const mia = ++generacion;

  // 1. RESPUESTA VISUAL inmediata: el usuario ve que algo pasa
  lista.dataset.estado = 'buscando';

  // 2. Ceder: el fotograma con el estado 'buscando' se pinta ya
  await ceder();
  if (mia !== generacion) return;          // el usuario siguio escribiendo

  // 3. Filtrar por lotes, cediendo entre ellos
  const coincidencias = [];
  const LOTE = 2000;
  for (let i = 0; i < productos.length; i += LOTE) {
    if (mia !== generacion) return;
    for (let j = i; j < Math.min(i + LOTE, productos.length); j++) {
      if (productos[j].busqueda.includes(consulta)) coincidencias.push(productos[j]);
    }
    await ceder();
  }
  if (mia !== generacion) return;

  // 4. Renderizar solo lo visible; el resto llega al desplazarse
  renderizarVentana(lista, coincidencias, 0, 50);
  contador.textContent = `${coincidencias.length} resultados`;
  delete lista.dataset.estado;
});
