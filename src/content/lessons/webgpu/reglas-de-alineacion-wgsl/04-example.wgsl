// stride = roundUp(AlignOf(vec3<f32>), SizeOf(vec3<f32>)) = roundUp(16, 12) = 16
var<storage, read> puntos : array<vec3<f32>>;
