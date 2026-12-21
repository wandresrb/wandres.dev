@group(0) @binding(0) var empaquetado : texture_storage_2d<r32uint, write>;

let bits = pack4x8unorm(vec4<f32>(r, g, b, a));
textureStore(empaquetado, coord, vec4<u32>(bits, 0u, 0u, 0u));
