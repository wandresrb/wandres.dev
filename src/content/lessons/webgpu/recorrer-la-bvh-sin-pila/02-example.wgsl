const SIN_CORTE : f32 = 3.4e38;      // el mayor f32 normal: nunca es un impacto real

fn interseccionCaja(o: vec3<f32>, invD: vec3<f32>,
                    cmin: vec3<f32>, cmax: vec3<f32>,
                    tMin: f32, tMax: f32) -> f32 {
  let ta = (cmin - o) * invD;
  let tb = (cmax - o) * invD;

  let t0 = min(ta, tb);              // por componente: el plano de entrada
  let t1 = max(ta, tb);              // por componente: el plano de salida

  let entrada = max(max(t0.x, t0.y), max(t0.z, tMin));
  let salida  = min(min(t1.x, t1.y), min(t1.z, tMax));

  return select(SIN_CORTE, entrada, entrada <= salida);
}
