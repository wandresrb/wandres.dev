ctx.textAlign = 'left';
console.log(ctx.measureText('Hola').actualBoundingBoxLeft);   // proximo a 0

ctx.textAlign = 'center';
console.log(ctx.measureText('Hola').actualBoundingBoxLeft);   // la mitad del ancho
