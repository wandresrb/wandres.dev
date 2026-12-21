const BASE : u32 = 32u;
const TAM  : u32 = BASE * 2u;              // legal
var<workgroup> t : array<f32, TAM>;        // legal
