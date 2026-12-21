use std::ptr::NonNull;

// El esqueleto de una lista: el enlace es Option<NonNull<Nodo>>, nicho incluido.
struct Nodo<T> {
    valor: T,
    siguiente: Option<NonNull<Nodo<T>>>,   // None reutiliza el patron cero
}

struct Lista<T> {
    cabeza: Option<NonNull<Nodo<T>>>,
}
