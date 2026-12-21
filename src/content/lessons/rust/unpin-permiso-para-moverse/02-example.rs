// Unpin se deriva por composicion, igual que Send y Sync: si todos los campos
// son Unpin, el tipo entero es Unpin, sin que escribas absolutamente nada.
struct Punto { x: i32, y: String }   // i32 y String son Unpin => Punto es Unpin
