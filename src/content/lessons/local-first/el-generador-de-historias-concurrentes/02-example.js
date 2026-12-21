const orSet = {
  vacio: () => ({ vivos: new Map(), muertos: new Set() }),
  aplicar(s, op) {
    const vivos = new Map(s.vivos), muertos = new Set(s.muertos);
    if (op.clase === 'anadir') vivos.set(op.etiqueta, op.valor);
    else for (const [et, v] of vivos) if (v === op.valor) { muertos.add(et); vivos.delete(et); }
    return { vivos, muertos };
  },
  unir(a, b) {
    const muertos = new Set([...a.muertos, ...b.muertos]);
    const vivos = new Map([...a.vivos, ...b.vivos]);
    for (const et of muertos) vivos.delete(et);
    return { vivos, muertos };
  },
  observar: (s) => [...new Set(s.vivos.values())].sort(),
};
