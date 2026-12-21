// Un incremento se convierte en un estado que solo contiene ese incremento
function comoOperacion(replica, n) {
  return { [replica]: n }; // estado valido, mezclable, diminuto
}

// El receptor no distingue esto de un estado completo
const nuevo = mezclar(estadoLocal, comoOperacion("A", 1));
