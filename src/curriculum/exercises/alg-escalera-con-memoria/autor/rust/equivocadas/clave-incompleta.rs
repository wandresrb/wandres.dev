// concepto: programacion-dinamica
// error: ignora-subproblemas-especificos

use std::collections::HashMap;

fn subir(r: usize, ultimo: usize, pasos: &[usize], memo: &mut HashMap<(usize, usize), u64>) -> u64 {
    if r == 0 {
        return 1;
    }
    if let Some(&guardado) = memo.get(&(r, 0)) {
        return guardado;
    }
    let mut total = 0;
    for &p in pasos {
        if p <= r && p != ultimo {
            total += subir(r - p, p, pasos, memo);
        }
    }
    memo.insert((r, 0), total);
    total
}

pub fn formas(n: usize, pasos: &[usize]) -> (u64, usize) {
    let mut memo = HashMap::new();
    let maneras = subir(n, 0, pasos, &mut memo);
    (maneras, memo.len())
}
