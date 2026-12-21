const RESTANTE_POR_SEGUNDO = 0.002;      // cuanto queda de un rastro tras un segundo
const alfa = 1 - Math.pow(RESTANTE_POR_SEGUNDO, dt);
ctx.fillStyle = `rgba(30, 30, 46, ${alfa})`;
