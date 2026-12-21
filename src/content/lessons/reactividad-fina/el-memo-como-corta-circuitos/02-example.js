// En ejecutar(), la unica linea que decide si la cascada sigue o se corta
if (!nodo.iguales(nodo.valor, v)) {
  nodo.valor = v;
  for (const o of nodo.observadores) {
    if (o.estado >= SUCIO) continue;
    o.estado = SUCIO;                  // ascenso: la cascada continua
    if (o.efecto) planificar(o);
  }
}
// si son iguales, no se hace nada: la cascada muere aqui
