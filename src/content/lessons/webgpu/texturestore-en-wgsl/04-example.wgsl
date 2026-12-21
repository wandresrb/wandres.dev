// r32float: solo se guarda la componente x. Las otras tres son decorativas.
@group(0) @binding(0) var profundidad : texture_storage_2d<r32float, write>;
textureStore(profundidad, coord, vec4<f32>(z, 0.0, 0.0, 0.0));
