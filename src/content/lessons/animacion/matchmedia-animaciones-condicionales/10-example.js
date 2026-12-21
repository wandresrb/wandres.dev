// FRAGIL: se evalua una vez al cargar y no reacciona al cambio
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduce) crearAnimaciones();
