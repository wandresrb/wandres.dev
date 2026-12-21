use std::marker::PhantomPinned;

struct Inmovible {
    dato: String,
    interno: *const u8,     // pretende apuntar dentro de self.dato
    _fija: PhantomPinned,   // este campo hace que Inmovible sea !Unpin
}
