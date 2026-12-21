const atlas = {
  imagen: null,
  marcos: {
    'nave-1':   { x: 0,   y: 0,  w: 48, h: 48 },
    'nave-2':   { x: 48,  y: 0,  w: 48, h: 48 },
    'explota-1':{ x: 96,  y: 0,  w: 64, h: 64 },
    'explota-2':{ x: 160, y: 0,  w: 64, h: 64 },
  },
};

function sprite(ctx, nombre, dx, dy, escala = 1) {
  const m = atlas.marcos[nombre];
  if (!m) return;
  ctx.drawImage(atlas.imagen, m.x, m.y, m.w, m.h,
                Math.round(dx), Math.round(dy), m.w * escala, m.h * escala);
}
