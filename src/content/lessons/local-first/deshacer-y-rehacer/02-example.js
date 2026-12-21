function aplicar(registro, estado, nueva) {
  const posteriores = [];
  // 1. Deshacer hacia atras hasta que la nueva sea la ultima.
  while (registro.length > 0 && mayor(registro.at(-1).t, nueva.t)) {
    const op = registro.pop();
    deshacer(estado, op);
    posteriores.push(op);
  }
  // 2. Aplicar la nueva en su sitio.
  hacer(estado, nueva);
  registro.push(nueva);
  // 3. Rehacer en orden, comprobando de nuevo cada una.
  while (posteriores.length > 0) {
    const op = posteriores.pop();
    hacer(estado, op); // puede pasar de efectiva a inefectiva y al reves
    registro.push(op);
  }
}

function hacer(estado, op) {
  if (!esSeguro(estado.padre, op.c, op.p)) {
    op.efectiva = false; // se registra igual, sin tocar el estado
    return;
  }
  op.padreViejo = estado.padre.get(op.c); // lo que hara falta para deshacer
  op.efectiva = true;
  estado.padre.set(op.c, op.p);
}

function deshacer(estado, op) {
  if (!op.efectiva) return; // no toco el estado, no hay nada que revertir
  if (op.padreViejo === undefined) estado.padre.delete(op.c);
  else estado.padre.set(op.c, op.padreViejo);
}
