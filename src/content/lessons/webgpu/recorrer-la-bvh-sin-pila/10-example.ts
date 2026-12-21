function aplanarConSaltos(raiz: NodoTmp, total: number): ArrayBuffer {
  const buf = new ArrayBuffer(total * 32);
  const f32 = new Float32Array(buf);
  const u32 = new Uint32Array(buf);
  let siguiente = 0;

  const escribir = (nodo: NodoTmp, escape: number): number => {
    const yo = siguiente++;
    const o  = yo * 8;
    f32[o + 0] = nodo.caja.min[0];
    f32[o + 1] = nodo.caja.min[1];
    f32[o + 2] = nodo.caja.min[2];
    f32[o + 4] = nodo.caja.max[0];
    f32[o + 5] = nodo.caja.max[1];
    f32[o + 6] = nodo.caja.max[2];
    u32[o + 3] = escape;

    if (nodo.cuenta > 0) {
      u32[o + 7] = ((nodo.primero << 8) | nodo.cuenta) >>> 0;   // hoja: nunca 0
    } else {
      u32[o + 7] = 0;
      const iIzq = escribir(nodo.izq!, 0);        // escape provisional
      const iDer = escribir(nodo.der!, escape);   // el derecho hereda el del padre
      u32[iIzq * 8 + 3] = iDer;                   // parche: el izquierdo salta al derecho
    }
    return yo;
  };

  escribir(raiz, total);                          // la raiz escapa al final: fin del bucle
  return buf;
}
