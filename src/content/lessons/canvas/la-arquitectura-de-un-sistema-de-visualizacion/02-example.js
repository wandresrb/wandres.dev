export function especificar(datos, { ancho, alto, opciones = {} }) {
  const dominioY = opciones.desdeCero
    ? [0, Math.max(...datos.map(d => d.valor))]
    : extension(datos, d => d.valor);

  const y = escalaLineal({ dominio: redondearDominio(...dominioY, 5), rango: [alto, 0] });
  const x = escalaBanda({ dominio: datos.map(d => d.etiqueta), rango: [0, ancho],
                          paddingInner: 0.2 });

  return {
    ancho, alto,
    barras: datos.map(d => ({
      clave: d.id,
      x: x(d.etiqueta),
      y: y(d.valor),
      ancho: x.ancho(),
      alto: alto - y(d.valor),
      color: '#89b4fa',
      etiqueta: d.etiqueta,
      valor: d.valor,
    })),
    ejeY: marcas(...y.dominio(), 5).map(v => ({ y: y(v), texto: formatear(v) })),
    ejeX: datos.map(d => ({ x: x.centro(d.etiqueta), texto: d.etiqueta })),
    // Se exporta la inversa para el hit testing, no las escalas enteras
    valorEnX: (px) => datos[Math.floor((px / ancho) * datos.length)],
  };
}
