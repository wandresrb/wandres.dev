// El mismo elemento que gobierna offset-path se puede medir.
const pista = document.querySelector('#pista');
const total = pista.getTotalLength();

// Preparar el trazo para dibujarse: la tecnica del dasharray.
pista.style.strokeDasharray = total;
pista.style.strokeDashoffset = total;

// Punto y tangente al 60% del recorrido, en unidades de usuario.
const t = 0.6;
const p = pista.getPointAtLength(total * t);
const q = pista.getPointAtLength(Math.min(total, total * t + 1));
const anguloGrados = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;

console.log(p.x, p.y, anguloGrados);
