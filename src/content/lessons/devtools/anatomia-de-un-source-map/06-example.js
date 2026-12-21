async function auditarMapa(url) {
  const mapa = await (await fetch(url)).json();
  const segmentos = decodificarMappings(mapa.mappings);
  const conNombre = segmentos.filter(s => s.nombre !== undefined).length;
  console.table([{
    version: mapa.version,
    fuentes: mapa.sources.length,
    tieneContenido: Array.isArray(mapa.sourcesContent) && mapa.sourcesContent.every(Boolean),
    nombres: (mapa.names || []).length,
    segmentos: segmentos.length,
    segmentosConNombre: conNombre,
    ignorados: (mapa.ignoreList || []).length,
    lineasGeneradas: mapa.mappings.split(';').length
  }]);
  const sinContenido = (mapa.sources || []).filter((_, i) => !mapa.sourcesContent?.[i]);
  if (sinContenido.length) console.warn('fuentes sin sourcesContent:', sinContenido);
  return { mapa, segmentos };
}
