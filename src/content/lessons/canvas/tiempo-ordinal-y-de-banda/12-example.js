const x = escalaBanda({
  dominio: ['Ene', 'Feb', 'Mar', 'Abr'],
  rango: [0, ancho],
  paddingInner: 0.2,
});

barras.forEach(b => {
  rect.setAttribute('x', x(b.mes));
  rect.setAttribute('width', x.ancho());
});
// Y la etiqueta del eje, centrada bajo la barra
texto.setAttribute('x', x.centro(b.mes));
