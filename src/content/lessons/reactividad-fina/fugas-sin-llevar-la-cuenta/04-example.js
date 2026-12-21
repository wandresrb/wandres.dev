// La fuente vive en un modulo, para siempre
const usuarioGlobal = senal(null);

function fila(datos) {
  const li = document.createElement('li');
  const grande = new Array(10000).fill(datos);      // capturado por el cierre
  efecto(() => { li.textContent = `${usuarioGlobal()?.nombre}: ${grande.length}`; });
  return li;
}
