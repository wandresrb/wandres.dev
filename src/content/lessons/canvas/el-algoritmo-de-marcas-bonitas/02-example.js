const E10 = Math.sqrt(50);   // 7.0710678...
const E5  = Math.sqrt(10);   // 3.1622776...
const E2  = Math.sqrt(2);    // 1.4142135...

function incrementoDeMarca(d0, d1, contador = 10) {
  const paso = (d1 - d0) / Math.max(1, contador);
  const potencia = Math.floor(Math.log10(paso));
  const mantisa = paso / Math.pow(10, potencia);   // queda en el intervalo de 1 a 10
  const factor = mantisa >= E10 ? 10
               : mantisa >= E5  ? 5
               : mantisa >= E2  ? 2
               : 1;
  return potencia >= 0
    ? factor * Math.pow(10, potencia)
    : -Math.pow(10, -potencia) / factor;
}
