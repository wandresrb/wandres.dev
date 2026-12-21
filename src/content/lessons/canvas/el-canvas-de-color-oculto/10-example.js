function objetoCerca(ctxOculto, x, y, radio = 2) {
  const lado = radio * 2 + 1;
  const d = ctxOculto.getImageData(x - radio, y - radio, lado, lado).data;
  const votos = new Map();
  for (let i = 0; i < d.length; i += 4) {
    const o = objetoEnPixel(d.subarray(i, i + 4));
    if (o) votos.set(o, (votos.get(o) ?? 0) + 1);
  }
  let mejor = null, max = 0;
  for (const [o, n] of votos) if (n > max) { max = n; mejor = o; }
  return mejor;
}
