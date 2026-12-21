struct Material {
  color     : vec4f,
  rugosidad : f32,
  metalico  : f32,
};

struct Modelo {
  transformada : mat4x4f,
  material     : Material,      // anidar structs normales es legal
};
