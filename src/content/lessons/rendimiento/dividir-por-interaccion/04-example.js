function precargarConIntencion(elemento, cargar) {
  let disparado = false;
  const disparar = () => {
    if (disparado) return;
    disparado = true;
    cargar();   // devuelve la promesa; la memorizacion la hace quien llama
  };
  elemento.addEventListener('pointerenter', disparar, { once: true, passive: true });
  elemento.addEventListener('pointerdown', disparar, { once: true, passive: true });
  elemento.addEventListener('focusin', disparar, { once: true });
  return () => {
    elemento.removeEventListener('pointerenter', disparar);
    elemento.removeEventListener('pointerdown', disparar);
    elemento.removeEventListener('focusin', disparar);
  };
}

let editorPromesa = null;
const cargarEditor = () => (editorPromesa ??= import('./editor/EditorRico.js'));
precargarConIntencion(document.querySelector('#abrir-editor'), cargarEditor);
