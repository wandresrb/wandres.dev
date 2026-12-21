// tests/api.rs
mod common;

#[test]
fn saluda() {
    let c = common::cliente_de_prueba();
    assert_eq!(c.saludo(), "hola");
}
