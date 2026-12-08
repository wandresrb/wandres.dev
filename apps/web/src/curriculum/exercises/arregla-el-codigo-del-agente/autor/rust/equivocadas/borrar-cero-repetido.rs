// concepto: estructura-equivocada
// error: borrar-cero-repetido

use std::collections::{HashSet, VecDeque};

pub fn unicos(datos: &[i64]) -> usize {
    let mut vistos = HashSet::new();
    for x in datos {
        if !vistos.contains(x) {
            vistos.insert(*x);
        }
    }
    vistos.len()
}

pub fn suma_en_orden(cola: Vec<i64>) -> i64 {
    let mut cola = cola;
    let (mut s, mut t) = (0i64, 0i64);
    while !cola.is_empty() {
        let v = cola.remove(0);
        s = s.wrapping_add(t.wrapping_mul(v));
        t += 1;
    }
    s
}
