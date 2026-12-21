// Componer y descomponer, con enteros de longitud variable
function componer({ version, codec, funcion, resumen }) {
  return concat(varint(version), varint(codec), varint(funcion),
                varint(resumen.length), resumen);
}

function descomponer(bytes) {
  const [version, r1] = leerVarint(bytes);
  const [codec, r2] = leerVarint(r1);
  const [funcion, r3] = leerVarint(r2);
  const [longitud, r4] = leerVarint(r3);
  return { version, codec, funcion, resumen: r4.slice(0, longitud) };
}
