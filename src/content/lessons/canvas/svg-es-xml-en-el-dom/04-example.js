// Correcto
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
const circulo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
circulo.setAttribute('cx', '50');
circulo.setAttribute('cy', '50');
circulo.setAttribute('r', '40');
svg.appendChild(circulo);
document.body.appendChild(svg);
