struct Luz {
  posicion   : vec3<f32>,
  intensidad : f32,
  color      : vec3<f32>,
  radio      : f32,
};

struct Escena {
  ambiente : vec4<f32>,
  numLuces : u32,
  luces    : array<Luz, 8>,
};
