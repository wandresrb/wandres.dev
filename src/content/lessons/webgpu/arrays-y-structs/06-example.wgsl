struct Escena {
  numeroDeLuces : u32,
  ambiente      : vec3f,
  luces         : array<Luz>,     // tiene que ir la ultima
};

@group(0) @binding(1) var<storage, read> escena : Escena;
