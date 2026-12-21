#[test]
#[should_panic(expected = "division por cero")]
fn divide_entre_cero_estalla() {
    dividir(10, 0);
}
