const p = document.querySelector('#forma');

// Cuanto mide el perimetro dibujado, en unidades de usuario
const L = p.getTotalLength();

// Que punto hay al 37 por ciento del recorrido
const { x, y } = p.getPointAtLength(0.37 * L);

// Cae este punto dentro del relleno? Y sobre el trazo?
const punto = new DOMPoint(12, 12);
p.isPointInFill(punto);
p.isPointInStroke(punto);
