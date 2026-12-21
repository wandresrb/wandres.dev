// Al salir de la lista: guardar cuanto se habia cargado y donde estaba.
history.scrollRestoration = 'manual';

function guardarEstado(scroller, paginasCargadas) {
  sessionStorage.setItem(
    'lista:' + location.pathname,
    JSON.stringify({ scroll: scroller.scrollTop, paginas: paginasCargadas })
  );
}

// Al entrar: recargar las paginas y RESTAURAR DESPUES de montarlas.
async function restaurarEstado(scroller, cargarPagina) {
  const bruto = sessionStorage.getItem('lista:' + location.pathname);
  if (!bruto) return;
  const { scroll, paginas } = JSON.parse(bruto);
  for (let p = 0; p < paginas; p++) await cargarPagina(p);
  // Dos fotogramas: uno para que el DOM se monte, otro para que el
  // layout resuelva la altura. Antes de eso, scrollTop se recorta.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      scroller.scrollTop = scroll;
    })
  );
}
