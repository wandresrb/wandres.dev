// Convierte una funcion f(t) definida en [0,1] en una cadena linear().
// Los extremos se fuerzan a 0 y 1 para evitar errores de redondeo.
function aLinear(f, puntos = 24, decimales = 4) {
  const r = (v) => Number(v.toFixed(decimales));
  const valores = [];
  for (let i = 0; i < puntos; i++) {
    const t = i / (puntos - 1);
    valores.push(i === 0 ? 0 : i === puntos - 1 ? 1 : r(f(t)));
  }
  return `linear(${valores.join(', ')})`;
}

// Ejemplo: una curva con dos inflexiones, imposible con cubic-bezier.
const dobleInflexion = (t) => t + 0.18 * Math.sin(2 * Math.PI * t);
console.log(aLinear(dobleInflexion, 20));
