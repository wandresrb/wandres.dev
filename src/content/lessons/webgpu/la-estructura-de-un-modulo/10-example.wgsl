const TAM_GRUPO : u32 = 64u;
const_assert TAM_GRUPO % 32u == 0u;   // el shader asume multiplo del ancho de onda tipico

@compute @workgroup_size(TAM_GRUPO)
fn cs() { /* ... */ }
