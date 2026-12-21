// Granularidad efectiva gruesa en un motor fino
const vista = memo(() => ({
  cabecera: titulo(),
  cuerpo: elementos().map(formatear),
  pie: `${elementos().length} elementos`,
}));
// Cambiar el titulo reconstruye el cuerpo entero

// Granularidad efectiva fina: tres nodos independientes
const cabecera = memo(() => titulo());
const cuerpo = memo(() => elementos().map(formatear));
const pie = memo(() => `${elementos().length} elementos`);
