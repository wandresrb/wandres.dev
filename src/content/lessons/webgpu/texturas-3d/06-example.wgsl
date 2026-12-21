@group(0) @binding(0) var volumen : texture_3d<f32>;
@group(0) @binding(1) var smp     : sampler;

let muestra = textureSample(volumen, smp, vec3<f32>(u, v, w));
