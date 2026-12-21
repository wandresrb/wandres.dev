const boton = document.querySelector('#abrir-editor');
let editorPromesa = null;

boton.addEventListener('click', async () => {
  boton.disabled = true;
  boton.textContent = 'Abriendo…';
  editorPromesa ??= import('./editor/EditorRico.js');
  const { crearEditor } = await editorPromesa;
  crearEditor(document.querySelector('#zona-editor'));
  boton.hidden = true;
});
