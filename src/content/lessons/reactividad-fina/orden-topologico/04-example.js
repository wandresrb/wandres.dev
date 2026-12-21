function escribir(fuente, valor) {
  if (fuente.iguales(fuente.valor, valor)) return;
  fuente.valor = valor;

  const cola = new ColaDePrioridad((x, y) => x.altura - y.altura);
  for (const o of fuente.observadores) cola.meter(o);

  const enCola = new Set(cola.elementos());
  while (!cola.vacia()) {
    const nodo = cola.sacar();           // siempre el de menor altura
    enCola.delete(nodo);
    const anterior = nodo.valor;
    ejecutar(nodo);
    if (!nodo.iguales(anterior, nodo.valor)) {
      for (const o of nodo.observadores) {
        if (enCola.has(o)) continue;      // ya esta pendiente
        cola.meter(o); enCola.add(o);
      }
    }
  }
}
