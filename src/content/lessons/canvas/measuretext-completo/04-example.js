ctx.font = 'italic 64px Georgia, serif';
const m = ctx.measureText('fj');
console.log('avance:', m.width);
console.log('tinta:', m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
// En muchas fuentes la tinta es MAS ancha que el avance
