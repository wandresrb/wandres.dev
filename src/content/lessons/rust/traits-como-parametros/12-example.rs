fn pares_al_cuadrado(hasta: u32) -> impl Iterator<Item = u32> {
    (0..hasta).filter(|n| n % 2 == 0).map(|n| n * n)
}
