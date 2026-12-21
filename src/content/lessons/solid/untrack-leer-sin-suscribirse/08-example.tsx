// intención: recalcular el total cuando cambian los items
const total = createMemo(() => {
  const lista = items();               // dependencia correcta
  const tasa = untrack(() => iva());   // CONGELADO: si iva cambia, total NO se recomputa
  return lista.reduce((s, i) => s + i.precio * (1 + tasa), 0);
});
