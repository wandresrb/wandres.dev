const svg = document.querySelector('svg');
const b = svg.getBBox();                 // caja del contenido en unidades de usuario
const m = 4;                             // margen en las mismas unidades
svg.setAttribute('viewBox', `${b.x - m} ${b.y - m} ${b.width + m * 2} ${b.height + m * 2}`);
