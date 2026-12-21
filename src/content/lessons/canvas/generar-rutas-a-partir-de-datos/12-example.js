// Mal: el redondeo entra en el calculo
const puntos = datos.map(d => ({
  x: r(escalaX(d.fecha)),
  y: r(escalaY(d.valor)),
}));

// Bien: se calcula en doble precision y se redondea al escribir
const puntos = datos.map(d => ({
  x: escalaX(d.fecha),
  y: escalaY(d.valor),
}));
const d = lineaCompacta(puntos);  // el redondeo esta dentro
