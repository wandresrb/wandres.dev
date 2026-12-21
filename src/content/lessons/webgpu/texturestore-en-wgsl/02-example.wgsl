// 1D: coordenada escalar.
@group(0) @binding(0) var linea : texture_storage_1d<rgba8unorm, write>;
textureStore(linea, i, vec4<f32>(c, 1.0));

// 2D: coordenada vec2.
@group(0) @binding(1) var imagen : texture_storage_2d<rgba8unorm, write>;
textureStore(imagen, vec2<i32>(x, y), vec4<f32>(c, 1.0));

// 2D array: coordenada vec2 más índice de capa como argumento aparte.
@group(0) @binding(2) var capas : texture_storage_2d_array<rgba8unorm, write>;
textureStore(capas, vec2<i32>(x, y), capa, vec4<f32>(c, 1.0));

// 3D: coordenada vec3.
@group(0) @binding(3) var volumen : texture_storage_3d<rgba16float, write>;
textureStore(volumen, vec3<i32>(x, y, z), vec4<f32>(c, 1.0));
