// concepto: costo-total
// error: costo-total-es-el-maximo-por-operacion

pub fn quitar(a: &[i64], x: i64) -> Vec<i64> {
    a.iter().copied().filter(|&v| v != x).collect()
}

pub fn movimientos_uno_a_uno(a: &[i64], x: i64) -> u64 {
    let mut total = 0u64;
    let mut quedan = a.len() as u64;
    let mut ceros_antes = 0u64;
    for (i, &v) in a.iter().enumerate() {
        if v == x {
            let posicion = i as u64 - ceros_antes;
            total = total.max(quedan - posicion - 1);
            quedan -= 1;
            ceros_antes += 1;
        }
    }
    total
}

pub fn escrituras_compactando(a: &[i64], x: i64) -> u64 {
    a.iter().filter(|&&v| v != x).count() as u64
}
