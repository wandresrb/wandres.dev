function percentil(xs: number[], p: number): number {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(p * s.length))];
}

const utiles = muestras.slice(120);        // tira los dos primeros segundos
console.log("mediana", percentil(utiles, 0.5).toFixed(1));
console.log("p95    ", percentil(utiles, 0.95).toFixed(1));
console.log("p99    ", percentil(utiles, 0.99).toFixed(1));
