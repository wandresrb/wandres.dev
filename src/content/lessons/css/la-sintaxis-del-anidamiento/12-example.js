const hoja = document.styleSheets[0];
const regla = hoja.cssRules[0];        // la regla .card
console.log(regla.cssRules.length);    // las reglas anidadas dentro de ella
