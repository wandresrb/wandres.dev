fn intersecarTriangulo(rayo: Rayo, v0: vec3<f32>, v1: vec3<f32>, v2: vec3<f32>,
                       tMin: f32, tMax: f32, id: u32, hit: ptr<function, Hit>) -> bool {
  let e1 = v1 - v0;
  let e2 = v2 - v0;

  let p   = cross(rayo.dir, e2);
  let det = dot(e1, p);

  // Doble cara:  abs(det) < EPS  -> rayo paralelo al plano del triangulo.
  // Una cara:    det < EPS       -> ademas descarta las caras traseras.
  if (abs(det) < EPS) { return false; }

  let invDet = 1.0 / det;
  let s = rayo.origen - v0;

  let u = dot(s, p) * invDet;
  if (u < 0.0 || u > 1.0) { return false; }

  let q = cross(s, e1);
  let w = dot(rayo.dir, q) * invDet;
  if (w < 0.0 || u + w > 1.0) { return false; }

  let t = dot(e2, q) * invDet;
  if (t < tMin || t > tMax) { return false; }

  (*hit).t      = t;
  (*hit).normal = cross(e1, e2);     // sin normalizar: cuesta menos aqui
  (*hit).uv     = vec2<f32>(u, w);   // baricentricas: el tercer peso es 1-u-w
  (*hit).id     = id;
  return true;
}
