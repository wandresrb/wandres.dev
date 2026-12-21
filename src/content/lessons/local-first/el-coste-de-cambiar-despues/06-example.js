// Una adaptacion a la granularidad de la libreria, escrita fuera de la frontera
function guardarParrafo(doc, texto) {
  // Agrupamos en una sola transaccion porque escribir caracter a caracter
  // genera mas operaciones de las que esta libreria maneja con holgura.
  enUnaSolaTransaccion(doc, () => escribir(doc, texto));
}

// El comentario justifica una propiedad de la dependencia, pero el codigo
// vive en la aplicacion. Al cambiar de libreria nadie sabra por que existe,
// y se conservara por miedo o se borrara sin medir. Ambas son malas.
