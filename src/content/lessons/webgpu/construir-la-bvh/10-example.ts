const contar = (n: NodoTmp): number =>
  n.cuenta > 0 ? 1 : 1 + contar(n.izq!) + contar(n.der!);

function aplanar(raiz: NodoTmp): ArrayBuffer {
  const buf = new ArrayBuffer(contar(raiz) * 32);
  const f32 = new Float32Array(buf);
  const u32 = new Uint32Array(buf);
  let siguiente = 0;

  const escribir = (nodo: NodoTmp): number => {
    const yo = siguiente++;
    const o  = yo * 8;                                    // 8 palabras de 32 bits
    f32[o + 0] = nodo.caja.min[0];
    f32[o + 1] = nodo.caja.min[1];
    f32[o + 2] = nodo.caja.min[2];
    f32[o + 4] = nodo.caja.max[0];
    f32[o + 5] = nodo.caja.max[1];
    f32[o + 6] = nodo.caja.max[2];

    if (nodo.cuenta > 0) {
      u32[o + 3] = nodo.primero;
      u32[o + 7] = nodo.cuenta;                           // mayor que 0 => hoja
    } else {
      escribir(nodo.izq!);                                // cae en yo + 1: implicito
      u32[o + 3] = escribir(nodo.der!);                   // el derecho, explicito
      u32[o + 7] = 0;                                     // 0 => nodo interno
    }
    return yo;
  };

  escribir(raiz);
  return buf;
}

const bufNodos = device.createBuffer({
  size: nodosPlanos.byteLength,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  label: 'bvh-nodos',
});
device.queue.writeBuffer(bufNodos, 0, nodosPlanos);
