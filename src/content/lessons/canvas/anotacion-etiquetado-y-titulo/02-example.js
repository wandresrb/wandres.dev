// Al final de cada linea, fuera del area de dibujo
for (const serie of series) {
  const ultimo = serie.puntos[serie.puntos.length - 1];
  const t = el('text', {
    x: x(ultimo.fecha) + 6,
    y: y(ultimo.valor),
    dy: '0.32em',
    fill: color(serie.nombre),
    'font-size': 12,
  }, [serie.nombre]);
  capa.appendChild(t);
}
