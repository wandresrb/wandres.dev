function ancestros(nodo, acc = new Set()) {
  for (const f of nodo.fuentes ?? []) {
    if (acc.has(f)) continue;
    acc.add(f);
    ancestros(f, acc);
  }
  return acc;
}

function rombosEn(nodo) {
  const fuentes = [...(nodo.fuentes ?? [])];
  const encontrados = [];
  for (let i = 0; i < fuentes.length; i++) {
    for (let j = i + 1; j < fuentes.length; j++) {
      const a = ancestros(fuentes[i]), b = ancestros(fuentes[j]);
      a.add(fuentes[i]); b.add(fuentes[j]);
      for (const comun of a) if (b.has(comun)) encontrados.push({ comun, via: [fuentes[i], fuentes[j]] });
    }
  }
  return encontrados;
}
