const capas = [];
for (const hoja of document.styleSheets) {
  let reglas;
  try { reglas = hoja.cssRules; } catch { continue; }
  for (const r of reglas) {
    if (r.name) capas.push(r.name);              // bloque de capa
    else if (r.nameList) capas.push(...r.nameList); // sentencia de capa
  }
}
console.log(capas);
