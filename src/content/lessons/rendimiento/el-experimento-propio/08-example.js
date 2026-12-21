// Chi cuadrado con un grado de libertad. Por encima de 10,83
// la probabilidad de que sea azar es menor que 1 entre 1000.
function repartoCorrecto(nA, nB, proporcionEsperadaA = 0.5) {
  const total = nA + nB;
  const espA = total * proporcionEsperadaA;
  const espB = total * (1 - proporcionEsperadaA);
  const chi = (nA - espA) ** 2 / espA + (nB - espB) ** 2 / espB;
  return { chi: Number(chi.toFixed(2)), sospechoso: chi > 10.83 };
}

repartoCorrecto(48120, 51880);   // { chi: 53.79, sospechoso: true }
