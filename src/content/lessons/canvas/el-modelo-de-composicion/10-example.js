// Atenuar un grupo como una unidad
const capa = document.createElement('canvas');
capa.width = W; capa.height = H;
const cctx = capa.getContext('2d');
dibujarGrupo(cctx);                     // las partes se solapan a plena opacidad
ctx.globalAlpha = 0.5;
ctx.drawImage(capa, 0, 0);              // el grupo entero al 50 %
ctx.globalAlpha = 1;
