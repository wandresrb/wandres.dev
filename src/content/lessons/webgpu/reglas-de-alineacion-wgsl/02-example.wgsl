struct A {
  v : vec3<f32>,   // offset 0,  ocupa 0..12
  f : f32,         // offset 12: cabe en el hueco. SizeOf(A) = 16
};

struct B {
  v : vec3<f32>,   // offset 0,  ocupa 0..12
  w : vec3<f32>,   // offset 16: se alinea a 16, hueco de 4 bytes en 12..16
};                 // SizeOf(B) = roundUp(16, 16 + 12) = 32
