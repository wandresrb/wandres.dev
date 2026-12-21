// concepto: cota-inferior-del-problema
// error: n-log-n-vale-para-todo-ordenamiento

pub fn ordenes(n: u32) -> u128 {
    (1..=n as u128).product()
}

pub fn minimo(n: u32) -> u32 {
    let hojas = 1u128 << (n * (32 - n.saturating_sub(1).leading_zeros())).min(120);
    let mut h = 0;
    while (1u128 << h) < hojas {
        h += 1;
    }
    h
}

pub fn posible(n: u32, c: u32) -> bool {
    c >= minimo(n)
}
