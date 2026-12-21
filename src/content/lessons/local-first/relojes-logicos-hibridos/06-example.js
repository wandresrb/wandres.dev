const COTA_MS = 5 * 60 * 1000; // tolerancia de deriva declarada explicitamente

function alRecibirConDefensa(r, m, avisar) {
  const pt = r.ahora();
  if (m.l - pt > COTA_MS) {
    avisar({ tipo: "sello_adelantado", exceso: m.l - pt });
    return alRecibir(r, { l: pt, c: m.c }); // se acepta el dato, se recorta la marca
  }
  return alRecibir(r, m);
}
