// concepto: estructura-equivocada
// error: contiene-en-bucle

use std::collections::{HashSet, VecDeque};

pub fn unicos(datos: &[i64]) -> usize {
    let mut vistos = Vec::new();
    for x in datos {
        if !vistos.contains(x) {
            vistos.push(*x);
        }
    }
    vistos.len()
}

pub fn suma_en_orden(cola: Vec<i64>) -> i64 {
    let mut cola: VecDeque<i64> = cola.into();
    let (mut s, mut t) = (0i64, 0i64);
    while let Some(v) = cola.pop_front() {
        s = s.wrapping_add(t.wrapping_mul(v));
        t += 1;
    }
    s
}
