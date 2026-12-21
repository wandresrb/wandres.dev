override TAM : u32 = 64u;

var<workgroup> parciales : array<f32, TAM>;      // legal: espacio workgroup
// var<private> tabla : array<f32, TAM>;         // ERROR: espacio private

@compute @workgroup_size(TAM)                    // legal
fn cs(@builtin(local_invocation_index) li : u32) {
  if li < TAM { parciales[li] = 0.0; }           // legal: expresion de ejecucion
}
