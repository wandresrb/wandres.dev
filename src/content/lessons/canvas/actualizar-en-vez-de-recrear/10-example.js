// Mal: fuerza un layout por iteracion
for (const t of etiquetas) {
  const caja = t.getBBox();              // lectura: fuerza layout
  t.setAttribute('x', caja.x + 4);       // escritura: invalida el layout
}
