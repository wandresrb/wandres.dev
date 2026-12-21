const mismoContenido = (a: Uint8Array, b: Uint8Array) =>
  huella(a) === huella(b) && iguales(a, b)
