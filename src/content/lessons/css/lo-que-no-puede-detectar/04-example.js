function soportaCaracteristica(consulta) {
  return matchMedia(consulta).media !== 'not all';
}

soportaCaracteristica('(prefers-reduced-motion: reduce)');   // true
soportaCaracteristica('(caracteristica-inventada: 1)');      // false
