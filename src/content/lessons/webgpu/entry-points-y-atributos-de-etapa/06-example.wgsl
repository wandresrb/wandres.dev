struct EntradaVS {
  @location(0) posicion : vec3f,
  @location(1) uv       : vec2f,
  @builtin(instance_index) instancia : u32,
};

struct SalidaVS {
  @builtin(position) clip : vec4f,
  @location(0)       uv   : vec2f,
};

@vertex
fn vs(entrada : EntradaVS) -> SalidaVS {
  var salida : SalidaVS;
  salida.clip = vec4f(entrada.posicion, 1.0);
  salida.uv   = entrada.uv;
  return salida;
}
