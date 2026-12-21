const buscar = (t: Bst, x: number): boolean =>
  t === null ? false : x === t.clave ? true : buscar(x < t.clave ? t.izq : t.der, x)
