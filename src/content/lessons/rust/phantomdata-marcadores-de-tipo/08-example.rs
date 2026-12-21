use std::marker::PhantomData;

struct Id<T> {
    valor: u64,
    _tipo: PhantomData<T>,
}

impl<T> Id<T> {
    fn nuevo(valor: u64) -> Id<T> {
        Id { valor, _tipo: PhantomData }
    }
}

struct Usuario;
struct Producto;

fn buscar_usuario(id: Id<Usuario>) { /* ... */ }

fn main() {
    let u: Id<Usuario> = Id::nuevo(1);
    let p: Id<Producto> = Id::nuevo(1);
    buscar_usuario(u);      // OK
    // buscar_usuario(p);   // ERROR: se esperaba Id<Usuario>, no Id<Producto>
}
