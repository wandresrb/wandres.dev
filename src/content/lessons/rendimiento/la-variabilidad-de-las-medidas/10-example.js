// Intervalo de confianza del 95 % para la diferencia de medianas.
function mediana(xs) {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function remuestrear(xs) {
  const out = new Array(xs.length);
  for (let i = 0; i < xs.length; i++) {
    out[i] = xs[(Math.random() * xs.length) | 0];
  }
  return out;
}

export function intervaloDeDiferencia(base, cambio, repeticiones = 5000) {
  const difs = new Array(repeticiones);
  for (let i = 0; i < repeticiones; i++) {
    difs[i] = mediana(remuestrear(cambio)) - mediana(remuestrear(base));
  }
  difs.sort((a, b) => a - b);
  const inf = difs[Math.floor(repeticiones * 0.025)];
  const sup = difs[Math.floor(repeticiones * 0.975)];
  return {
    diferencia: Math.round(mediana(cambio) - mediana(base)),
    inferior: Math.round(inf),
    superior: Math.round(sup),
    significativo: inf > 0 || sup < 0,
  };
}
