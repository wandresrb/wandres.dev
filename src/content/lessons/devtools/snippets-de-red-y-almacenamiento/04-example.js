// Que hay en localStorage y sessionStorage, y cuanto ocupa
(async () => {
  const auditar = (almacen, nombre) => {
    const filas = Object.keys(almacen).map(k => {
      const v = almacen.getItem(k) ?? '';
      let tipo = 'texto';
      try { const p = JSON.parse(v); tipo = Array.isArray(p) ? `array[${p.length}]` : typeof p === 'object' && p ? `objeto{${Object.keys(p).length}}` : typeof p; } catch {}
      return { clave: k.slice(0, 45), tipo, bytes: new Blob([k + v]).size, muestra: v.slice(0, 45) };
    }).sort((a, b) => b.bytes - a.bytes);
    const total = filas.reduce((s, f) => s + f.bytes, 0);
    console.log(`%c${nombre}%c ${filas.length} claves, ${(total / 1024).toFixed(1)} kB`,
      'background:#94e2d5;color:#11111b;padding:1px 5px;border-radius:3px', '');
    if (filas.length) console.table(filas);
    return total;
  };

  auditar(localStorage, 'localStorage');
  auditar(sessionStorage, 'sessionStorage');

  if (navigator.storage?.estimate) {
    const e = await navigator.storage.estimate();
    console.table([{
      usadoMB: (e.usage / 1048576).toFixed(2),
      cuotaMB: (e.quota / 1048576).toFixed(0),
      porcentaje: (e.usage / e.quota * 100).toFixed(3) + '%',
      persistente: await navigator.storage.persisted?.()
    }]);
  }
})();
