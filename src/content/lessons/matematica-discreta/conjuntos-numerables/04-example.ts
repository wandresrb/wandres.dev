// Los pares por antidiagonales: cada grupo es finito y se agota.
function* pares(): Generator<[number, number]> {
  for (let s = 2; ; s++) for (let p = 1; p < s; p++) yield [p, s - p]
}

// El barrido que no vale: el bucle interior no devuelve nunca el control.
// for (let p = 1; ; p++) for (let q = 1; ; q++) yield [p, q]
