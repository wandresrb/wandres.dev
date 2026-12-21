// La superficie mínima que un motor de almacenamiento espera del mundo.
const capaDeFicheros = {
  abrir(nombre)                 { /* devuelve un descriptor */ },
  leer(fd, destino, offset)     { /* llena destino desde offset */ },
  escribir(fd, origen, offset)  { /* escribe origen en offset */ },
  truncar(fd, tamano)           { /* fija el tamano */ },
  tamano(fd)                    { /* consulta el tamano */ },
  vaciar(fd)                    { /* fuerza la bajada a disco */ },
  cerrar(fd)                    { /* libera */ },
};
