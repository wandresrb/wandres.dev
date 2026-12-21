#[cronometrado]
fn calculo_pesado(n: u64) -> u64 {
    (0..n).sum()
}
// Al llamarla, ademas de devolver su resultado, imprime por stderr:
// calculo_pesado tardo 1.2ms
