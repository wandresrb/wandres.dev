fn main() {
    let (x, y, z) = (42, 3.14, 'R');   // un let, tres bindings
    println!("{x} {y} {z}");

    let ((a, b), c) = ((1, 2), 3);     // los patrones anidan
    let (_, importante) = (0, 99);     // _ descarta lo que no usas
    println!("{a} {b} {c} {importante}");
}
