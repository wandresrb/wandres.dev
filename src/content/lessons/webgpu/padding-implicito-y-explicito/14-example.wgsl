// A: miembro de relleno.
struct A {
  v  : vec3<f32>,
  _p : f32,
  w  : vec3<f32>,
  _q : f32,
};

// B: atributo de tamaño.
struct B {
  @size(16) v : vec3<f32>,
  @size(16) w : vec3<f32>,
};
