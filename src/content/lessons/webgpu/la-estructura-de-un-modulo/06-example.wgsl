@group(0) @binding(0) var<uniform> camara : Camara;     // espacio explicito
@group(0) @binding(1) var muestreo : sampler;           // espacio handle, implicito
@group(0) @binding(2) var albedo : texture_2d<f32>;     // idem
