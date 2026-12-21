export async function insertarFilasCediendo(contenedor, datos, { senal } = {}) {
  const TAM_LOTE = 250;
  for (let i = 0; i < datos.length; i += TAM_LOTE) {
    if (senal?.aborted) return;
    // Construir en un fragmento: no toca el arbol vivo, no dispara layout
    const frag = document.createDocumentFragment();
    const lote = datos.slice(i, i + TAM_LOTE);
    for (const d of lote) frag.append(construirFila(d));
    // Una sola confirmacion por lote: un layout, no 250
    contenedor.append(frag);
    await ceder();
  }
}
