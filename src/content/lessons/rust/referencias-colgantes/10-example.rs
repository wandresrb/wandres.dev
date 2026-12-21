fn primero<'a>(v: &'a [i32]) -> &'a i32 {
    &v[0]   // la referencia devuelta vive tanto como el préstamo de entrada `v`
}

fn main() {
    let numeros = vec![10, 20, 30];
    let r = primero(&numeros);   // `numeros` sigue vivo mientras usemos `r`
    println!("{r}");             // 10
}
