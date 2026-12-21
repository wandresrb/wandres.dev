// 1. Destructuración explícita
const { valor } = props;

// 2. Parámetro destructurado (el reflejo de React)
function Boton({ etiqueta, onClick }) { /* ... */ }

// 3. Rest, que además fuerza a leer TODAS las props de golpe
const { clase, ...resto } = props;
