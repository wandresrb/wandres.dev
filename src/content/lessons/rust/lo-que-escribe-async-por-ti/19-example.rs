async fn suma_lenta() -> i32 {
    let numeros = [1, 2, 3];
    let primero = &numeros[0];
    pedir("/espera").await;
    primero + numeros[2]
}
