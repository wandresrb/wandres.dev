// A partir de un pin: `p: Pin<&mut T>`
let compartida: &T = p.as_ref().get_ref();  // referencia compartida: SÍ, no puede mover
// let exclusiva: &mut T = p.get_mut();      // &mut T seguro: solo si T es Unpin (lección 4)
let re: Pin<&mut T> = p.as_mut();            // otro pin, sigue restringido
