async function conReintentos<T>(op: () => Promise<T>, intentos: number): Promise<T> {
  let restantes = intentos
  while (true) {
    try { return await op() }
    catch (e) { if (--restantes === 0) throw e }
  }
}
