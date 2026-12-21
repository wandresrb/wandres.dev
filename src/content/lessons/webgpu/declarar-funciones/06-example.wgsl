// Copia un array de 256 flotantes en cada llamada.
fn sumaCopia(v : array<f32, 256>) -> f32 { /* ... */ }

// No copia nada: pasa una direccion.
fn sumaPuntero(p : ptr<function, array<f32, 256>>) -> f32 { /* ... */ }
