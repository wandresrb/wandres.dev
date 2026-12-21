// Multibufer: el paralelismo esta entre objetos, nunca dentro de uno
function resumirLote(ficheros) {
  // ocho estados independientes avanzan a la vez en los carriles del registro
  return ficheros.map(sha256);   // escala con el numero de ficheros
}
// Un solo fichero de diez gigabytes usa exactamente un carril y un nucleo
