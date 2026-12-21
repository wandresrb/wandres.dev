// Analizador de HAR: pégalo en la consola y elige el fichero
(() => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.har,application/json';
  input.onchange = async () => {
    const har = JSON.parse(await input.files[0].text());
    const es = har.log.entries;
    console.log('Peticiones:', es.length, '| Paginas:', har.log.pages?.length ?? 0);

    // 1. Las mas lentas
    console.group('Las diez mas lentas');
    console.table(es.slice().sort((a, b) => b.time - a.time).slice(0, 10).map(e => ({
      url: e.request.url.split('?')[0].slice(-52),
      metodo: e.request.method,
      estado: e.response.status,
      ms: Math.round(e.time),
      esperaMs: Math.round(e.timings.wait ?? 0),
      kb: Math.round((e.response.bodySize > 0 ? e.response.bodySize : 0) / 1024)
    })));
    console.groupEnd();

    // 2. Los estados que no son de exito
    const malos = es.filter(e => e.response.status >= 400 || e.response.status === 0);
    console.group('Respuestas problematicas: ' + malos.length);
    if (malos.length) console.table(malos.map(e => ({
      url: e.request.url.slice(-60), estado: e.response.status, texto: e.response.statusText
    })));
    console.groupEnd();

    // 3. Reparto del tiempo por origen
    const porOrigen = {};
    for (const e of es) {
      const o = new URL(e.request.url).origin;
      porOrigen[o] = porOrigen[o] || { origen: o, peticiones: 0, msTotal: 0, kb: 0 };
      porOrigen[o].peticiones++;
      porOrigen[o].msTotal += e.time;
      porOrigen[o].kb += Math.max(0, e.response.bodySize) / 1024;
    }
    console.group('Reparto por origen');
    console.table(Object.values(porOrigen)
      .map(o => ({ ...o, msTotal: Math.round(o.msTotal), kb: Math.round(o.kb) }))
      .sort((a, b) => b.msTotal - a.msTotal));
    console.groupEnd();

    // 4. Deteccion de secretos que la variante saneada no quita
    const sospechosas = /(token|key|secret|passwd|password|session|auth|bearer|jwt)/i;
    const fugas = [];
    for (const e of es) {
      for (const q of e.request.queryString || []) {
        if (sospechosas.test(q.name)) fugas.push({ donde: 'query', campo: q.name, url: e.request.url.slice(-45) });
      }
      const cuerpo = e.request.postData?.text;
      if (cuerpo && sospechosas.test(cuerpo)) fugas.push({ donde: 'cuerpo', campo: '(ver)', url: e.request.url.slice(-45) });
    }
    if (fugas.length) { console.warn('Posibles credenciales dentro del HAR:'); console.table(fugas); }
    else console.log('No se han encontrado nombres de campo sospechosos.');
  };
  input.click();
})();
