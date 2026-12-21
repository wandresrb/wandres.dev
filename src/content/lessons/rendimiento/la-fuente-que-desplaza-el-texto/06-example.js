async function metricas(familia, tamano = 128) {
  await document.fonts.load(`${tamano}px "${familia}"`);   // obligatorio: si no, cae a la de reserva
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${tamano}px "${familia}"`;

  const alfabeto = 'AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz';
  const m = ctx.measureText(alfabeto);
  const v = ctx.measureText('Hxg');

  return {
    familia,
    ascenso: +(v.fontBoundingBoxAscent / tamano).toFixed(4),
    descenso: +(v.fontBoundingBoxDescent / tamano).toFixed(4),
    anchoMedio: +(m.width / alfabeto.length / tamano).toFixed(4),
  };
}

console.table([
  await metricas('MiFuente'),
  await metricas('Arial'),
  await metricas('Helvetica'),
]);
