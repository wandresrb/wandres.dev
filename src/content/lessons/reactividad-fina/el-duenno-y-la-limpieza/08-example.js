  if (nodo.estado !== SUCIO) return;
  limpiar(nodo);                                  // <- punto 2: destruir lo de la pasada anterior
  desatar(nodo);
  const oA = Observador, dA = Duenno;
  Observador = nodo; Duenno = nodo;               // soy observador y duenno a la vez
  try {
    // ... igual que en la parte 2
  } finally {
    Observador = oA; Duenno = dA;
    nodo.estado = LIMPIO;
  }
