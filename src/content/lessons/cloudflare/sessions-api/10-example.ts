async function conReintento(fn, intentos = 3) {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (e) { if (i >= intentos - 1) throw e; }
  }
}
