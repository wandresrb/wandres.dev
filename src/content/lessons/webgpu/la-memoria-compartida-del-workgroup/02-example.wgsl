const TAM: u32 = 256u;

var<workgroup> parcial: array<f32, TAM>;
var<workgroup> tile: array<array<f32, 16>, 16>;
var<workgroup> bandera: atomic<u32>;
