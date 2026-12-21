override TAM: u32 = 64u;
var<workgroup> buf: array<f32, TAM>;   // ERROR: TAM no es const
