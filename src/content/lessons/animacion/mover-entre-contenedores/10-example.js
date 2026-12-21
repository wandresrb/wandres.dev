// Diagnostico: comprobar si Flip esta animando algo de verdad
const tl = Flip.from(estado, { duration: 0.5 });
console.log("duracion de la timeline:", tl.duration());
// Si sale 0, Flip no encontro ninguna diferencia que animar
