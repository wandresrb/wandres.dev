const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const duracion = reducir ? 0 : 600;
