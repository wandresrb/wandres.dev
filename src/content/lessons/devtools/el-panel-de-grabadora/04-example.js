// Señalizar el estado en el DOM para que la automatizacion pueda esperarlo
function marcarEstado(elemento, estado) {
  elemento.dataset.estado = estado;               // 'cargando' | 'listo' | 'error'
  elemento.setAttribute('aria-busy', String(estado === 'cargando'));
}

async function cargarPedidos(contenedor) {
  marcarEstado(contenedor, 'cargando');
  try {
    const r = await fetch('/api/pedidos');
    if (!r.ok) throw new Error('respuesta ' + r.status);
    const datos = await r.json();
    contenedor.innerHTML = datos.map(p => '<li>' + p.id + '</li>').join('');
    contenedor.dataset.cuantos = String(datos.length);
    marcarEstado(contenedor, 'listo');
  } catch (e) {
    contenedor.dataset.error = e.message;
    marcarEstado(contenedor, 'error');
  }
}
