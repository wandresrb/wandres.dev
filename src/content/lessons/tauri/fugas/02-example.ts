// El componente se monta, registra, y no guarda nada.
async function montar() {
  await listen('catalogo-actualizado', (e) => refrescar(e.payload));
}
