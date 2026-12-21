function especificar(datos, { ancho, alto }) {
  const maxY = Math.max(...datos.map(d => d.valor));
  const paso = ancho / datos.length;
  const relleno = 0.2;

  const barras = datos.map((d, i) => ({
    clave: d.etiqueta,
    x: i * paso + (paso * relleno) / 2,
    y: alto - (d.valor / maxY) * alto,
    ancho: paso * (1 - relleno),
    alto: (d.valor / maxY) * alto,
    valor: d.valor,
    etiqueta: d.etiqueta,
  }));

  const marcas = [0, 0.25, 0.5, 0.75, 1].map(f => ({
    y: alto - f * alto,
    texto: Math.round(f * maxY).toLocaleString('es-ES'),
  }));

  return { barras, marcas, ancho, alto };
}
