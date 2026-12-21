function* naturales() {
  let n = 0;
  while (true) yield n++; // no produce nada hasta que se hace pull
}

const it = naturales();
it.next().value; // 0  — el consumidor decide cuándo avanzar
it.next().value; // 1
