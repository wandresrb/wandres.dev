#[test]
fn saldo_no_negativo() {
    let saldo = calcular_saldo();
    assert!(saldo >= 0, "el saldo quedo negativo: {saldo}");
}
