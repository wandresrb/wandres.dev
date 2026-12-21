export function nivelInicial(renderer) {
  const cap = renderer.capabilities;

  // Descarte duro: hardware claramente antiguo
  if (cap.maxTextureSize < 8192 || cap.precision !== 'highp') return 'bajo';

  const tactil = matchMedia('(pointer: coarse)').matches;
  const memoria = navigator.deviceMemory ?? 4;
  const nucleos = navigator.hardwareConcurrency ?? 4;

  // Movil: empieza en medio y deja que el vigilante decida
  if (tactil) return memoria >= 6 && nucleos >= 6 ? 'medio' : 'bajo';

  // Escritorio: empieza en medio salvo senales claras de equipo modesto
  if (memoria <= 4 || nucleos <= 4) return 'medio';

  return 'alto';
}
