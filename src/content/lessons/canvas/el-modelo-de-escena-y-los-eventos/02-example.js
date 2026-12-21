const escena = {
  objetos: [],                    // datos del dominio, sin estado de interfaz
  porId: new Map(),               // acceso directo por identificador
  orden: [],                      // identificadores ordenados de atras hacia delante
  interaccion: {
    resaltado: null,              // solo identificadores, nunca referencias
    seleccion: new Set(),
    arrastrando: null,
  },
  version: 0,                     // sube cuando cambia algo que obliga a redibujar
};

function anadir(objeto) {
  escena.objetos.push(objeto);
  escena.porId.set(objeto.id, objeto);
  escena.orden.push(objeto.id);
  escena.version++;
}

function dibujarOrdenado(ctx) {
  for (const id of escena.orden) dibujarObjeto(ctx, escena.porId.get(id));
}

function buscarOrdenado(x, y) {
  for (let i = escena.orden.length - 1; i >= 0; i--) {   // al reves: lo de delante primero
    const o = escena.porId.get(escena.orden[i]);
    if (contiene(o, x, y)) return o.id;
  }
  return null;
}
