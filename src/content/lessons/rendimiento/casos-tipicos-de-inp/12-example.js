campo.addEventListener('input', (e) => {
const consulta = e.target.value;
interaccion('busqueda', {
    visual: () => { lista.dataset.estado = 'buscando'; },
    trabajo: async (vigente) => {
      const res = await filtrarPorLotes(productos, consulta, vigente);
      if (!vigente()) return;
      renderizarVentana(lista, res, 0, 50);
      delete lista.dataset.estado;
    },
    diferido: () => analitica.evento('busqueda', { consulta }),
});
});
