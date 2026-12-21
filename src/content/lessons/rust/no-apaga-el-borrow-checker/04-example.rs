fn main() {
    let mut x = 10;
    let p1 = &raw mut x;      // puntero crudo: crear es seguro
    let p2 = &raw mut x;      // DOS punteros mut al mismo dato: PERMITIDO
    unsafe {
        *p1 += 1;            // el bloque solo autoriza el desreferenciado
        *p2 += 1;
    }
    println!("{x}");
}
