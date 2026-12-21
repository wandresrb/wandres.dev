struct Camara {
  vista      : mat4x4<f32>,
  proyeccion : mat4x4<f32>,
  viewProj   : mat4x4<f32>,
  posicion   : vec3<f32>,
  tiempo     : f32,
};

struct Luz {
  posicion  : vec3<f32>,
  intensidad: f32,
  color     : vec3<f32>,
  radio     : f32,
};

struct Material {
  colorBase : vec4<f32>,
  rugosidad : f32,
  metalico  : f32,
  normalMul : f32,
  _relleno  : f32,
};

struct Objeto {
  modelo : mat4x4<f32>,
  normal : mat4x4<f32>,
};

@group(0) @binding(0) var<uniform>            camara   : Camara;
@group(0) @binding(1) var<storage, read>      luces    : array<Luz>;
@group(0) @binding(2) var                     sombras  : texture_depth_2d;
@group(0) @binding(3) var                     cmpSombra: sampler_comparison;
@group(0) @binding(4) var                     lut      : texture_3d<f32>;
@group(0) @binding(5) var                     lutSmp   : sampler;

@group(1) @binding(0) var<uniform>            material : Material;
@group(1) @binding(1) var                     albedo   : texture_2d<f32>;
@group(1) @binding(2) var                     normalTx : texture_2d<f32>;
@group(1) @binding(3) var                     mrTx     : texture_2d<f32>;
@group(1) @binding(4) var                     smp      : sampler;

@group(2) @binding(0) var<uniform>            objeto   : Objeto;

@group(3) @binding(0) var<storage, read>      indicesLuz : array<u32>;
@group(3) @binding(1) var<storage, read>      rangosLuz  : array<vec2<u32>>;
