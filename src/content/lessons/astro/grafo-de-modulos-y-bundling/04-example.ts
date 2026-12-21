// un import dinamico crea un punto de division explicito
async function abrirEditor() {
  const { montarEditor } = await import('./editor-pesado.js');
  montarEditor();
}
