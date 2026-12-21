fn main() {
    let precio = 12000;
    let cantidad = 3;
    let mut total = precio * cantidad;
    if cantidad >= 3 {
        total = total - 2000;
    }
    total = total + 5000;
    println!("{cantidad} a {precio}: pagas {total}");
}
