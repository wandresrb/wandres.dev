fn intersecarPlano(rayo: Rayo, p0: vec3<f32>, n: vec3<f32>,
                   tMin: f32, tMax: f32, id: u32, hit: ptr<function, Hit>) -> bool {
  let den = dot(n, rayo.dir);
  if (abs(den) < EPS) { return false; }        // rayo paralelo al plano

  let t = dot(n, p0 - rayo.origen) / den;
  if (t < tMin || t > tMax) { return false; }

  (*hit).t      = t;
  (*hit).normal = select(n, -n, den > 0.0);    // siempre mirando al rayo
  (*hit).id     = id;
  (*hit).uv     = vec2<f32>(0.0);
  return true;
}
