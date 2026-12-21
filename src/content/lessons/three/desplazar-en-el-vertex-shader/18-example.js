// La misma fórmula que el shader, en JavaScript, para los pocos puntos que hagan falta.
function alturaCPU( x, z, t, amplitud ) {
  return Math.sin( x * 0.6 + t ) * Math.cos( z * 0.4 - t * 0.7 ) * amplitud;
}
