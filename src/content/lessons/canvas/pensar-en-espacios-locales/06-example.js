const escena = {
  transform: { x: 260, y: 180, rot: 0, escala: 1 },
  dibujar: pintarBrazo,
  hijos: [
    {
      transform: { x: 0, y: -70, rot: 0.4, escala: 1 },
      dibujar: pintarBrazo,
      hijos: [
        { transform: { x: 0, y: -60, rot: -0.7, escala: 0.9 },
          dibujar: pintarPinza, hijos: [] },
      ],
    },
  ],
};

function recorrer(ctx, nodo) {
  ctx.save();
  const t = nodo.transform;
  ctx.translate(t.x, t.y);
  ctx.rotate(t.rot);
  ctx.scale(t.escala, t.escala);
  nodo.dibujar(ctx);
  for (const h of nodo.hijos) recorrer(ctx, h);
  ctx.restore();
}
