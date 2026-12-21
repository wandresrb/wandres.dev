// Bien: una sola invalidacion
const cajas = etiquetas.map(t => t.getBBox());   // todas las lecturas
etiquetas.forEach((t, i) => {                     // todas las escrituras
  t.setAttribute('x', cajas[i].x + 4);
});
