ctx.font = '20px system-ui';
ctx.font = 'Arial';           // INVALIDA: falta el tamano
console.log(ctx.font);        // sigue siendo '20px system-ui'

ctx.font = '20 px system-ui'; // INVALIDA: espacio entre numero y unidad
ctx.font = 'bold system-ui';  // INVALIDA: falta el tamano
