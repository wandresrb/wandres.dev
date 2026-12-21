const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
let desplazamiento = null;

const interaccion = new Interaccion(canvas, buscarEnEscena, (tipo, id, p) => {
  const o = escena.porId.get(id);
  switch (tipo) {
    case 'entrar':  escena.interaccion.resaltado = id; escena.version++; break;
    case 'salir':   escena.interaccion.resaltado = null; escena.version++; break;
    case 'pulsar':
      desplazamiento = { dx: p.x - o.x, dy: p.y - o.y };
      escena.interaccion.arrastrando = id;
      escena.orden.splice(escena.orden.indexOf(id), 1);
      escena.orden.push(id);                  // traer al frente
      escena.version++;
      break;
    case 'arrastrar':
      if (!desplazamiento || id === null) break;
      o.x = p.x - desplazamiento.dx;
      o.y = p.y - desplazamiento.dy;
      escena.version++;
      break;
    case 'soltar':
      desplazamiento = null;
      escena.interaccion.arrastrando = null;
      escena.version++;
      break;
    case 'clic':
      escena.interaccion.seleccion.has(id)
        ? escena.interaccion.seleccion.delete(id)
        : escena.interaccion.seleccion.add(id);
      escena.version++;
      break;
  }
});

let ultimaVersion = -1;
function marco() {
  interaccion.actualizar();
  if (escena.version !== ultimaVersion) {
    dibujarOrdenado(ctx);
    ultimaVersion = escena.version;
  }
  requestAnimationFrame(marco);
}
requestAnimationFrame(marco);
