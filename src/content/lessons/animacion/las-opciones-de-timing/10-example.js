async function secuencia(el) {
  await el.animate({ transform: ['scale(1)', 'scale(1.2)'] },
    { duration: 200, endDelay: 400, fill: 'forwards' }).finished;
  // aqui ya han pasado 600ms, y el elemento lleva 400 congelado en scale(1.2)
  await el.animate({ transform: ['scale(1.2)', 'scale(1)'] },
    { duration: 200, fill: 'forwards' }).finished;
}
