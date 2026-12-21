@compute @workgroup_size(64)
fn calcularFuerzas(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= p.conteo) { return; }
  let pos = parts[i].pos;
  let vel = parts[i].vel;
  let pi  = presion[i];

  var fPresion   = vec3f(0.0);
  var fViscosa   = vec3f(0.0);

  // ... bucle de 27 celdas, para cada vecina k con d y dd ...
  //   let dist = sqrt(dd);
  //   fPresion += gradSpiky(d, dist)
  //             * (-MASA * (pi + presion[k]) / (2.0 * densidad[k]));
  //   fViscosa += (parts[k].vel - vel)
  //             * (VISCOSIDAD * MASA * lapVisc(dist) / densidad[k]);

  let a = (fPresion + fViscosa) / densidad[i] + vec3f(0.0, -9.81, 0.0);
  aceleraciones[i] = a;
}
