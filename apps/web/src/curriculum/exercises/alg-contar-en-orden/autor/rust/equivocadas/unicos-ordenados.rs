// concepto: contar-con-hash
// error: hash-tiene-orden

use std::collections::{HashMap, HashSet};

pub fn contar(a: &[i64]) -> Vec<(i64, u64)> {
    let mut cuentas: HashMap<i64, u64> = HashMap::new();
    let mut orden = Vec::new();
    for &x in a {
        if !cuentas.contains_key(&x) {
            orden.sort(); orden.push(x);
        }
        *cuentas.entry(x).or_insert(0) += 1;
    }
    orden.iter().map(|x| (*x, cuentas[x])).collect()
}

pub fn sin_repetidos(a: &[i64]) -> Vec<i64> {
    let mut vistos = HashSet::new();
    let mut orden = Vec::new();
    for &x in a {
        if vistos.insert(x) {
            orden.push(x);
        }
    }
    orden
}
