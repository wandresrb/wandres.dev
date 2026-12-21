// @group(1) frecuencia: por material.
struct Material {
  colorBase : vec4<f32>,   // por material  -> ok
  rugosidad : f32,         // por material  -> ok
  metalico  : f32,         // por material  -> ok
  idObjeto  : u32,         // POR OBJETO    -> intruso, sácalo al grupo 2
};
