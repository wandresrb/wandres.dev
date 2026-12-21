const NIVELES = 32;
const coloresPorAlfa = Array.from({ length: NIVELES + 1 }, (_, i) =>
  `rgba(137, 180, 250, ${(i / NIVELES).toFixed(3)})`);

const idx = Math.round((p.vida / p.vidaMaxima) * NIVELES);
ctx.fillStyle = coloresPorAlfa[idx];      // cadena ya existente
