// Esquema del ciclo, con dependencias rastreadas
function escribir(fuente, valor) {
  fuente.valor = valor;
  for (const observador of fuente.observadores) marcarSucio(observador);
  vaciarCola();                              // solo lo alcanzable se recalcula
}
