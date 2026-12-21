// Comprobacion nocturna de fuga. Se ejecuta con un navegador dirigido.
async function comprobarFuga(pagina, ciclos = 12) {
  const medir = async () => {
    await pagina.evaluate(() => new Promise((r) => setTimeout(r, 1500)));
    const m = await pagina.evaluate(() =>
      performance.measureUserAgentSpecificMemory
        ? performance.measureUserAgentSpecificMemory().then((x) => x.bytes)
        : null
    );
    return m;
  };

  await recorridoCompleto(pagina);        // calentar y estabilizar
  const inicial = await medir();

  for (let i = 0; i < ciclos; i++) await recorridoCompleto(pagina);
  const final = await medir();

  const crecimientoPorCiclo = (final - inicial) / ciclos;
  return {
    inicial, final,
    crecimientoPorCiclo: Math.round(crecimientoPorCiclo),
    // Menos de 200 KB por ciclo es ruido; mas es una fuga.
    sospechoso: crecimientoPorCiclo > 200 * 1024,
  };
}
