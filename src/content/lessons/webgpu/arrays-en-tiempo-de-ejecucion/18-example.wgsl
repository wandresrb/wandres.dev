struct Params { gravedad : vec3<f32>, dt : f32, vivas : u32 };

@group(0) @binding(0) var<uniform> params : Params;
@group(0) @binding(1) var<storage, read_write> particulas : array<Particula>;
