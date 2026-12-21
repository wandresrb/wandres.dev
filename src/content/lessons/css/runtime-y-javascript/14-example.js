const estilos = getComputedStyle(document.documentElement);
const acento = estilos.getPropertyValue('--acento').trim();
contexto.strokeStyle = acento;
