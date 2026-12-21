@group(0) @binding(0) var origen : texture_storage_2d<rgba8unorm, read>;

let texel = textureLoad(origen, vec2<i32>(x, y));   // sin parámetro de nivel
