// Aproximadamente lo que sale
const { crearEditor } = await __cargarFragmento(
  () => import('./chunks/EditorRico-a3f9c1.js'),   // ruta con hash de contenido
  ['./chunks/vendor-quill-7b2e40.js']              // dependencias que hay que cargar antes
);
