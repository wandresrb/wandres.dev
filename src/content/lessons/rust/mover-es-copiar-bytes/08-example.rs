fn direccion<T>(v: &T) -> usize {
    v as *const T as usize        // la direccion donde vive el valor ahora mismo
}

fn main() {
    let s = String::from("dato");
    println!("antes del move: {:#x}", direccion(&s));
    let movido = s;               // move: el valor se reubica en `movido`
    println!("tras el move:   {:#x}", direccion(&movido)); // otra direccion distinta
}
