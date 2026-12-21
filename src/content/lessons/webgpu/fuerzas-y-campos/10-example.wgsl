fn hash31(c: vec3i) -> f32 {
  var h = (bitcast<u32>(c.x) * 73856093u)
        ^ (bitcast<u32>(c.y) * 19349663u)
        ^ (bitcast<u32>(c.z) * 83492791u);
  h = (h ^ (h >> 13u)) * 1274126177u;
  h = h ^ (h >> 16u);
  return f32(h) * (1.0 / 4294967296.0);
}

fn ruido3(p: vec3f) -> f32 {
  let i = vec3i(floor(p));
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);        // suavizado de Hermite
  let n000 = hash31(i + vec3i(0, 0, 0));
  let n100 = hash31(i + vec3i(1, 0, 0));
  let n010 = hash31(i + vec3i(0, 1, 0));
  let n110 = hash31(i + vec3i(1, 1, 0));
  let n001 = hash31(i + vec3i(0, 0, 1));
  let n101 = hash31(i + vec3i(1, 0, 1));
  let n011 = hash31(i + vec3i(0, 1, 1));
  let n111 = hash31(i + vec3i(1, 1, 1));
  let x00 = mix(n000, n100, u.x);
  let x10 = mix(n010, n110, u.x);
  let x01 = mix(n001, n101, u.x);
  let x11 = mix(n011, n111, u.x);
  return mix(mix(x00, x10, u.y), mix(x01, x11, u.y), u.z);
}

// Potencial vectorial: tres ruidos decorrelacionados por desplazamiento.
fn potencial(p: vec3f) -> vec3f {
  return vec3f(ruido3(p),
               ruido3(p + vec3f(31.41, 17.13,  7.77)),
               ruido3(p + vec3f(62.83, 91.19, 45.45)));
}

// Rotacional por diferencias centradas.
fn curl(p: vec3f) -> vec3f {
  let e = 0.15;
  let dx = vec3f(e, 0.0, 0.0);
  let dy = vec3f(0.0, e, 0.0);
  let dz = vec3f(0.0, 0.0, e);

  let px1 = potencial(p + dx); let px0 = potencial(p - dx);
  let py1 = potencial(p + dy); let py0 = potencial(p - dy);
  let pz1 = potencial(p + dz); let pz0 = potencial(p - dz);

  let inv = 1.0 / (2.0 * e);
  return vec3f(
    ((py1.z - py0.z) - (pz1.y - pz0.y)) * inv,
    ((pz1.x - pz0.x) - (px1.z - px0.z)) * inv,
    ((px1.y - px0.y) - (py1.x - py0.x)) * inv,
  );
}
