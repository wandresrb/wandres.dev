override TAM_X : u32 = 8u;
override TAM_Y : u32 = 8u;

var<workgroup> tesela : array<f32, 64>;   // ojo: este si necesita un tamaño fijo o un override

@compute @workgroup_size(TAM_X, TAM_Y)
fn cs(@builtin(local_invocation_index) li : u32) { /* ... */ }
