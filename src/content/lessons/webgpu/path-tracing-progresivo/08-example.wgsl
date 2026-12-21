fn muestrearCoseno(n: vec3<f32>) -> vec3<f32> {
  let r1 = aleatorio();
  let r2 = aleatorio();

  let r   = sqrt(r1);                        // radio en el disco
  let phi = 6.2831853071795864 * r2;
  let x = r * cos(phi);
  let y = r * sin(phi);
  let z = sqrt(max(0.0, 1.0 - r1));          // altura: proyeccion al hemisferio

  // Base ortonormal sin ramas alrededor de n (n debe estar normalizada).
  let s = select(-1.0, 1.0, n.z >= 0.0);
  let a = -1.0 / (s + n.z);
  let b = n.x * n.y * a;
  let t1 = vec3<f32>(1.0 + s * n.x * n.x * a, s * b, -s * n.x);
  let t2 = vec3<f32>(b, s + n.y * n.y * a, -n.y);

  return normalize(t1 * x + t2 * y + n * z);
}
