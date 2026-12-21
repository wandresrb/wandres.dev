// En la biblioteca estandar, literalmente:
pub fn drop<T>(_x: T) {}   // toma posesion; _x muere al acabar la funcion

fn main() {
    let pesado = String::from("un buffer grande");
    drop(pesado);            // se libera YA, no al final del scope
    // pesado ya no es usable: se movio a drop
}
