const original = {
  fecha: new Date(),
  etiquetas: new Set(['a', 'b']),
  saludar: () => 'hola',
  vacio: undefined,
}

const copia = JSON.parse(JSON.stringify(original))
// copia.fecha      -> cadena, ya no tiene metodos de fecha
// copia.etiquetas  -> objeto vacio, el contenido se perdio
// copia.saludar    -> no existe, la clave desaparecio
// copia.vacio      -> no existe
