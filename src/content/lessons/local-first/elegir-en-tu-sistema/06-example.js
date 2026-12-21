// Un nombre autodescriptivo cuesta dos bytes y se decide una sola vez
const nombre = { fn: 0x12, len: 32, digest: bytes };  // fn identifica la funcion
// Emitir con otra funcion no rompe nada: los antiguos siguen siendo resolubles
function resolver(n) {
  const f = FUNCIONES[n.fn];
  if (!f) throw new Error('funcion desconocida');     // fallo explicito, no silencioso
  return f;
}
