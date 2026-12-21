// La misma propiedad, tres representaciones distintas
const el = $0;
console.log(el.style.width);                        // especificado en linea, o cadena vacia
console.log(getComputedStyle(el).width);            // resuelto, en pixeles
console.log(el.getBoundingClientRect().width);      // usado real, incluye transformaciones
