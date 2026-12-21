use std::rc::Rc;

fn main() {
    let fuerte = Rc::new(42);
    let debil = Rc::downgrade(&fuerte);

    println!("{:?}", debil.upgrade());  // Some(42): el valor vive
    drop(fuerte);                       // cae el ultimo dueno fuerte
    println!("{:?}", debil.upgrade());  // None: el valor ya no existe
}
