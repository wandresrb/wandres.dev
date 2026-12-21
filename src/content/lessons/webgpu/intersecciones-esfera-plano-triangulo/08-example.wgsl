fn intersecarEsfera(rayo: Rayo, centro: vec3<f32>, radio: f32,
                    tMin: f32, tMax: f32, id: u32, hit: ptr<function, Hit>) -> bool {
  let oc = rayo.origen - centro;
  let h  = dot(oc, rayo.dir);

  // Discriminante geometrico: r^2 menos la distancia al eje del rayo, al cuadrado.
  let perp = oc - h * rayo.dir;
  let disc = radio * radio - dot(perp, perp);
  if (disc < 0.0) { return false; }

  let sd = sqrt(disc);

  // Vieta: q = -(h + signo(h)*sd) nunca cancela; la otra raiz es c/q.
  let q  = -(h + select(-sd, sd, h > 0.0));
  let c  = dot(oc, oc) - radio * radio;
  var t0 = q;
  var t1 = c / q;
  if (t0 > t1) { let tmp = t0; t0 = t1; t1 = tmp; }

  var t = t0;
  if (t < tMin || t > tMax) { t = t1; }
  if (t < tMin || t > tMax) { return false; }

  let p = rayo.origen + t * rayo.dir;
  (*hit).t      = t;
  (*hit).normal = (p - centro) / radio;
  (*hit).id     = id;

  // uv esferica: longitud y latitud normalizadas.
  let n = (*hit).normal;
  (*hit).uv = vec2<f32>(atan2(-n.z, n.x) * 0.15915494 + 0.5, acos(-n.y) * 0.31830989);
  return true;
}
