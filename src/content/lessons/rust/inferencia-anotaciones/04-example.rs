fn main() {
    let n = 42;      // sin más contexto -> i32
    let x = 3.14;    // sin más contexto -> f64
    let big = 42;    // pero si lo usamos como u64 más abajo...
    let _s: u64 = big;   // ...la restricción gana: big es u64
}
