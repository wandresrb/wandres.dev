#[derive(PartialEq, Eq, PartialOrd, Ord, Debug)]
struct Semver {
    mayor: u32,   // se compara primero
    menor: u32,   // solo desempata si 'mayor' coincide
    parche: u32,  // solo desempata si 'mayor' y 'menor' coinciden
}
