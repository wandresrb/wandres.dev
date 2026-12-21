// Cookies accesibles desde JavaScript, con atributos si el navegador lo permite
(async () => {
  if (globalThis.cookieStore?.getAll) {
    const todas = await cookieStore.getAll();
    console.table(todas.map(c => ({
      nombre: c.name,
      dominio: c.domain ?? '(host)',
      ruta: c.path,
      sameSite: c.sameSite,
      seguro: c.secure,
      expira: c.expires ? new Date(c.expires).toISOString().slice(0, 16) : 'sesion',
      bytes: new Blob([c.name + c.value]).size
    })).sort((a, b) => b.bytes - a.bytes));
  } else {
    console.table(document.cookie.split('; ').filter(Boolean).map(p => {
      const i = p.indexOf('=');
      return { nombre: p.slice(0, i), bytes: new Blob([p]).size, muestra: p.slice(i + 1, i + 40) };
    }).sort((a, b) => b.bytes - a.bytes));
  }
  const total = new Blob([document.cookie]).size;
  console.log('cookies visibles desde JavaScript:', total, 'bytes');
  if (total > 4096) console.warn('el conjunto supera los 4 kB y viaja en cada peticion al mismo origen');
})();
