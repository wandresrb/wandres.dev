// El logaritmo no desborda: da el tamaño sin construir el número.
const lnFact = (n: number) =>
  Array.from({ length: n }, (_, i) => Math.log(i + 1)).reduce((a, b) => a + b, 0)

const cifras = (n: number) => Math.floor(lnFact(n) / Math.LN10) + 1

cifras(52)     // 68, las ordenaciones de una baraja
cifras(1000)   // 2568, exacto pese a la aproximación
