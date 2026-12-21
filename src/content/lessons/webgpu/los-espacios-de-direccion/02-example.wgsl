var<private> semilla : u32;                                  // private
var<workgroup> parciales : array<f32, 64>;                   // workgroup

@group(0) @binding(0) var<uniform> camara : Camara;          // uniform
@group(0) @binding(1) var<storage, read> luces : array<Luz>; // storage de lectura
@group(0) @binding(2) var<storage, read_write> salida : array<vec4f>;
@group(0) @binding(3) var muestreo : sampler;                // handle
@group(0) @binding(4) var albedo : texture_2d<f32>;          // handle

fn ejemplo() {
  var acumulado : vec3f;      // function: el espacio se omite siempre
  acumulado.x = 1.0;
}
