const obj = document.querySelector('object');
obj.addEventListener('load', () => {
  const doc = obj.contentDocument;            // tambien obj.getSVGDocument()
  if (!doc) return;                            // otro origen: no hay acceso
  const estilo = doc.createElementNS('http://www.w3.org/2000/svg', 'style');
  estilo.textContent = '.barra { fill: #a6e3a1 }';
  doc.documentElement.appendChild(estilo);
  doc.querySelectorAll('.barra').forEach(b => {
    b.addEventListener('click', () => console.log(b.dataset.valor));
  });
});
