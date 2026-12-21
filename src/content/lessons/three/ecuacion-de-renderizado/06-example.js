// Estimador de Monte Carlo de la integral del hemisferio
// para una BRDF lambertiana: fr = albedo / PI, Li = 1.
function reflectanciaLambert(albedo = 0.8, muestras = 500000) {
  const fr = albedo / Math.PI;
  const pdf = 1 / (2 * Math.PI);   // muestreo uniforme del hemisferio
  let suma = 0;

  for (let i = 0; i < muestras; i++) {
    // Con muestreo uniforme en angulo solido, cos(theta) es uniforme en [0,1].
    const cosTheta = Math.random();
    const Li = 1.0;
    suma += (fr * Li * cosTheta) / pdf;
  }

  return suma / muestras;
}

console.log(reflectanciaLambert(0.8));  // ~0.7999, es decir, el albedo
