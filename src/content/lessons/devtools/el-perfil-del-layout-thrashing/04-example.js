// Version corregida: primero se lee todo, luego se escribe todo
function ajustarAlturasPorLotes(elementos) {
  // Fase de lectura: fuerza como mucho un recalculo
  const alturas = elementos.map(el => {
    el.style.height = 'auto';
    return el.scrollHeight;
  });
  // Ojo: el map de arriba sigue alternando. Hay que separarlo de verdad:
  return alturas;
}

// La separacion correcta, en dos pasadas completas
function ajustarBien(elementos) {
  for (const el of elementos) el.style.height = 'auto';   // escrituras
  const alturas = elementos.map(el => el.scrollHeight);   // lecturas: un recalculo
  elementos.forEach((el, i) => { el.style.height = alturas[i] + 'px'; }); // escrituras
}
