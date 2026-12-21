const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decodificarVLQ(cadena) {
  const salida = [];
  let valor = 0, desplazamiento = 0;
  for (const ch of cadena) {
    const digito = B64.indexOf(ch);
    if (digito < 0) throw new Error('caracter no valido: ' + ch);
    valor += (digito & 31) << desplazamiento;
    if (digito & 32) {
      desplazamiento += 5;
    } else {
      const negativo = valor & 1;
      valor >>= 1;
      salida.push(negativo ? -valor : valor);
      valor = 0;
      desplazamiento = 0;
    }
  }
  return salida;
}

function decodificarMappings(mappings) {
  const segmentos = [];
  let fuente = 0, lineaOrig = 0, columnaOrig = 0, nombre = 0;
  mappings.split(';').forEach((linea, lineaGen) => {
    let columnaGen = 0;
    if (!linea) return;
    for (const trozo of linea.split(',')) {
      const campos = decodificarVLQ(trozo);
      columnaGen += campos[0];
      const s = { lineaGen, columnaGen };
      if (campos.length >= 4) {
        fuente += campos[1];
        lineaOrig += campos[2];
        columnaOrig += campos[3];
        Object.assign(s, { fuente, lineaOrig, columnaOrig });
        if (campos.length === 5) { nombre += campos[4]; s.nombre = nombre; }
      }
      segmentos.push(s);
    }
  });
  return segmentos;
}

// Prueba
console.table(decodificarMappings('AAAA,SAASA,IAAT;AACA').slice(0, 10));
