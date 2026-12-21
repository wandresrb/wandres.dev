override TAM : u32 = 64u;

@compute @workgroup_size(TAM)       // legal: override
fn cs() { }

// @group(TAM) ...                  // ERROR: @group exige constante
