const barra = document.querySelector('.barra-principal');
new ResizeObserver(([e]) => {
  document.documentElement.style.setProperty(
    '--alto-barra', e.contentRect.height + 'px'
  );
}).observe(barra);
