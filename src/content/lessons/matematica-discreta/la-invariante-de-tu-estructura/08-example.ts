const enOrden = (t: Bst): number[] =>
  t === null ? [] : [...enOrden(t.izq), t.clave, ...enOrden(t.der)]
