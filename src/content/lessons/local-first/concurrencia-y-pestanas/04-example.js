async function conReintento(fn, intentos = 5) {
  for (let i = 0; i < intentos; i++) {
    try {
      return await fn();
    } catch (e) {
      const ocupado = /BUSY|IOERR/i.test(String(e && e.message));
      if (!ocupado || i === intentos - 1) throw e;
      await new Promise((r) => setTimeout(r, 20 * 2 ** i)); // espera creciente
    }
  }
}
