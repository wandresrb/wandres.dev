// tests/aritmetica.rs
use calculadora::suma;

#[test]
fn suma_desde_fuera() {
    assert_eq!(suma(2, 3), 5);
}
