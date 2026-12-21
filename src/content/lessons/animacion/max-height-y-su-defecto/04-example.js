// Cuanto de tu animacion se ve realmente.
function fraccionUtil(alturaReal, maximoDeclarado) {
  return Math.min(alturaReal / maximoDeclarado, 1);
}

console.log(fraccionUtil(200, 1000));   // 0.2  -> el 20% de la duracion
console.log(fraccionUtil(900, 1000));   // 0.9  -> el 90%, casi correcto
console.log(fraccionUtil(200, 250));    // 0.8  -> el 80%
