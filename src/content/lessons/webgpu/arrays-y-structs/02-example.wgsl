const CASCADAS : u32 = 4u;

struct Sombra {
  matriz : mat4x4f,
  radio  : f32,
};

var<private> tabla : array<f32, 8>;
var<private> rejilla : array<array<f32, 16>, 16>;   // 16 por 16
var<private> cascadas : array<Sombra, CASCADAS>;
