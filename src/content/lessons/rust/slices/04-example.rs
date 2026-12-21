fn main() {
    let mut v = vec![30, 10, 20, 50, 40];
    let medio: &mut [i32] = &mut v[1..4]; // vista mutable de [10, 20, 50]
    medio.sort();                          // ordena EN EL SITIO: [10, 20, 50]
    medio.swap(0, 2);                      // intercambia extremos: [50, 20, 10]
    println!("{v:?}");                     // [30, 50, 20, 10, 40]
}
