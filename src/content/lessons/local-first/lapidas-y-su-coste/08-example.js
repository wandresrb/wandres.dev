// Fusionar lapidas contiguas: de una por operacion a una por tramo
function comprimir(lapidas) {
  const ids = lapidas.map((l) => Number(l.id.split(":")[1])).sort((a, b) => a - b);
  const tramos = [];
  for (const n of ids) {
    const ultimo = tramos.at(-1);
    if (ultimo && ultimo[1] + 1 === n) ultimo[1] = n;
    else tramos.push([n, n]);
  }
  return tramos;
}

comprimir(lapidas).length;              // unos mil tramos en lugar de diecinueve mil
bytes(comprimir(lapidas)) < bytes(vivos);   // la compresion cambia el orden de magnitud
