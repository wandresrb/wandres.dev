fn inversa3x3(m : mat3x3f) -> mat3x3f {
  // Los cofactores son productos vectoriales de las columnas.
  let r0 = cross(m[1], m[2]);
  let r1 = cross(m[2], m[0]);
  let r2 = cross(m[0], m[1]);
  let invDet = 1.0 / dot(m[0], r0);
  // La adjunta se forma con esos vectores como FILAS, de ahi la traspuesta.
  return transpose(mat3x3f(r0, r1, r2)) * invDet;
}
