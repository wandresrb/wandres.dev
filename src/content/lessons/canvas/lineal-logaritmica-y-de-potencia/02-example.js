const lineal = (x, [d0, d1], [r0, r1]) =>
  r0 + ((x - d0) / (d1 - d0)) * (r1 - r0);
