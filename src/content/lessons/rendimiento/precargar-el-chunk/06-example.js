const cargarEditor = () => import('./editor/EditorRico.js');

boton.addEventListener('pointerenter', () => {
  cargarEditor();   // descarga, parsea, compila y evalua. La promesa se descarta.
}, { once: true, passive: true });

boton.addEventListener('click', async () => {
  const { crearEditor } = await cargarEditor();   // ya resuelto: instantaneo
  crearEditor(zona);
});
