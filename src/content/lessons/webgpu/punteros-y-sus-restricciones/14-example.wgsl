requires pointer_composite_access;

fn ajustar(p : ptr<function, Material>) {
  p.rugosidad = 0.5;        // en lugar de (*p).rugosidad
}

fn primero(p : ptr<function, array<f32, 8>>) -> f32 {
  return p[0];              // en lugar de (*p)[0]
}
