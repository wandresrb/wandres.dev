const MAX_REBOTES : u32 = 8u;

fn caminar(rayoInicial: Rayo) -> vec3<f32> {
  var radiancia  = vec3<f32>(0.0);
  var atenuacion = vec3<f32>(1.0);
  var rayo = rayoInicial;

  for (var rebote = 0u; rebote < MAX_REBOTES; rebote = rebote + 1u) {
    let h = trazar(rayo, 0.0, 1e30);

    if (h.id == SIN_IMPACTO) {                       // el camino se escapa al cielo
      radiancia = radiancia + atenuacion * cielo(rayo.dir);
      break;
    }

    let mat = materiales[matDePrim[h.id]];
    radiancia  = radiancia  + atenuacion * mat.emision;
    atenuacion = atenuacion * mat.albedo;            // la cancelacion del coseno

    // Ruleta rusa a partir del tercer rebote.
    if (rebote >= 2u) {
      let p = clamp(max(atenuacion.r, max(atenuacion.g, atenuacion.b)), 0.05, 1.0);
      if (aleatorio() > p) { break; }
      atenuacion = atenuacion / p;
    }

    let punto = rayo.origen + h.t * rayo.dir;
    let n = normalize(select(h.normal, -h.normal, dot(h.normal, rayo.dir) > 0.0));
    rayo = Rayo(desplazarOrigen(punto, n), muestrearCoseno(n));
  }
  return radiancia;
}
