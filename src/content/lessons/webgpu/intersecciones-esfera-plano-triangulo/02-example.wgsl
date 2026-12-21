struct Rayo {
  origen : vec3<f32>,
  dir    : vec3<f32>,        // unitaria: t se mide en unidades de mundo
};

struct Hit {
  t      : f32,
  normal : vec3<f32>,        // geometrica, sin normalizar por interpolar
  uv     : vec2<f32>,        // coordenadas baricentricas o de textura
  id     : u32,              // indice de primitiva; SIN_IMPACTO si no hay
};

const SIN_IMPACTO : u32 = 0xffffffffu;
const EPS         : f32 = 1e-8;
