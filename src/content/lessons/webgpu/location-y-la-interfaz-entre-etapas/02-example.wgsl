struct EntradaVS {
  @location(0) posicion : vec3f,      // 1: atributo del vertex buffer
};

struct SalidaVS {
  @builtin(position) clip : vec4f,
  @location(0) color : vec3f,         // 2: ranura entre etapas
};

@fragment
fn fs(entrada : SalidaVS) -> @location(0) vec4f {   // 3: attachment de color
  return vec4f(entrada.color, 1.0);
}
