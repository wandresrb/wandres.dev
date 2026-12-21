fn atenuacion(distancia : f32, radio : f32) -> f32 {
  let x = clamp(1.0 - distancia / radio, 0.0, 1.0);
  return x * x;
}

fn escribirResultado(indice : u32, valor : vec4f) {
  salida[indice] = valor;      // sin flecha: no devuelve nada
}
