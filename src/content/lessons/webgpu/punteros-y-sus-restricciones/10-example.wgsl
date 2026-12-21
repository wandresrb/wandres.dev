@group(0) @binding(0) var<storage, read> datos : array<f32>;

// Necesita unrestricted_pointer_parameters: el espacio es storage.
fn procesar(p : ptr<storage, array<f32>, read>) -> f32 { /* ... */ }

// Necesita unrestricted_pointer_parameters: apunta a un subobjeto.
fn tocar(p : ptr<function, f32>) { *p = 1.0; }
fn llamador() {
  var m : Material;
  tocar(&m.rugosidad);       // el argumento no es una variable completa
}
