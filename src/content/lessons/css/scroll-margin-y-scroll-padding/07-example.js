const cabecera = document.querySelector('.cabecera');
new ResizeObserver(([e]) => {
  document.documentElement.style.setProperty(
    '--alto-cabecera', e.contentRect.height + 'px'
  );
}).observe(cabecera);
