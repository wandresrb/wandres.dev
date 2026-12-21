fn suma(p : ptr<function, array<f32, 4>>) -> f32 {
  return (*p)[0] + (*p)[1] + (*p)[2] + (*p)[3];
}
