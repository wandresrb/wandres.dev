// Todos los contenedores con desplazamiento real en la pagina
console.table(
  [...document.querySelectorAll('*')]
    .filter(el => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)
    .map(el => ({
      elemento: el.tagName + (el.id ? '#' + el.id : el.className ? '.' + String(el.className).split(' ')[0] : ''),
      overflowY: getComputedStyle(el).overflowY,
      visible: el.clientHeight,
      contenido: el.scrollHeight
    }))
);
