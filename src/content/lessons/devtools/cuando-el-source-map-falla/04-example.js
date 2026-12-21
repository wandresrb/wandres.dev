// Comprueba los problemas habituales de un mapa
async function revisarMapa(urlMapa) {
  const r = await fetch(urlMapa);
  if (!r.ok) return console.error('el mapa no se puede descargar:', r.status);
  const m = await r.json();
  const problemas = [];
  if (m.version !== 3) problemas.push('version distinta de 3');
  if (!m.sources?.length) problemas.push('sin fuentes');
  if (!m.sourcesContent) problemas.push('falta sourcesContent entero');
  else {
    const huecos = m.sources.filter((_, i) => !m.sourcesContent[i]);
    if (huecos.length) problemas.push(`sin contenido: ${huecos.length} de ${m.sources.length}`);
  }
  if (!m.names?.length) problemas.push('sin nombres originales');
  if (!m.mappings) problemas.push('mappings vacio');
  console.log(problemas.length ? problemas : 'el mapa tiene buena pinta');
  return m;
}
