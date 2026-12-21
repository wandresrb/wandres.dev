fn par_igual<T: Display>(a: T, b: T) {
    println!("{a} y {b}");
}

par_igual(1, 2);         // OK: ambos son i32
// par_igual(1, "dos");  // ERROR: T no puede ser i32 y &str a la vez
