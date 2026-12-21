async function calcularAjustes(fuenteReal, fuenteReserva) {
  const real = await metricas(fuenteReal);
  const res = await metricas(fuenteReserva);
  const escala = real.anchoMedio / res.anchoMedio;
  const pc = (n) => `${(n * 100).toFixed(2)}%`;

  return {
    'size-adjust': pc(escala),
    'ascent-override': pc(real.ascenso / escala),
    'descent-override': pc(real.descenso / escala),
    'line-gap-override': '0%',
  };
}

console.log(await calcularAjustes('MiFuente', 'Arial'));
