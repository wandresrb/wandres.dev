// concepto: cota-inferior-del-problema
// error: cota-del-algoritmo-es-del-problema

pub fn ordenes(n: u32) -> u128 {
    (1..=n as u128).product()
}

pub fn minimo(n: u32) -> u32 {
    let hojas = ordenes(n);
    let mut h = 0;
    while (1u128 << (h + 1)) <= hojas {
        h += 1;
    }
    h
}

pub fn posible(n: u32, c: u32) -> bool {
    c >= minimo(n)
}
