fn mapaDeCalor(t: f32) -> vec3f {
  let x = clamp(t, 0.0, 1.0);
  return vec3f(
    smoothstep(0.5, 1.0, x),
    1.0 - abs(x - 0.5) * 2.0,
    1.0 - smoothstep(0.0, 0.5, x),
  );
}

@fragment
fn fs(entrada: Interpolado) -> @location(0) vec4f {
  let trazado = trazar(entrada.rayo);

  switch u.modoDepuracion {
    case 0u: { return vec4f(trazado.color, 1.0); }

    // Normales: de [-1,1] a [0,1]. Las costuras y las caras invertidas saltan solas.
    case 1u: { return vec4f(normalize(entrada.normal) * 0.5 + 0.5, 1.0); }

    // UV con fract: si hay estiramientos o solapes, se ven como bandas.
    case 2u: { return vec4f(fract(entrada.uv), 0.0, 1.0); }

    // Profundidad linealizada: sin linealizar es casi todo blanco y no dice nada.
    case 3u: { return vec4f(vec3f(linealizar(entrada.posicion.z)), 1.0); }

    // Coste: cuántos pasos ha dado el bucle. Encuentra el punto caliente al instante.
    case 4u: { return vec4f(mapaDeCalor(f32(trazado.pasos) / 64.0), 1.0); }

    // Índice de cluster como color pseudoaleatorio: verifica la asignación espacial.
    case 5u: { return vec4f(colorDeIndice(trazado.cluster), 1.0); }

    default: { return vec4f(1.0, 0.0, 1.0, 1.0); }   // magenta: modo desconocido
  }
}
