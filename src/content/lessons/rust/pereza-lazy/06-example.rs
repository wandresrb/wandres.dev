let suma: i64 = (1..=1_000_000)
    .map(|x| x * 2)
    .filter(|x| x % 3 == 0)
    .sum();
// Ni un solo Vec de un millon de elementos se materializa:
// los valores pasan de uno en uno por toda la cadena.
