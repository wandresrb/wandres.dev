// concepto: buscar-el-complemento
// error: suma-de-prefijos-es-subarreglo

use std::collections::HashMap;

pub fn par_con_suma(a: &[i64], k: i64) -> Option<(usize, usize)> {
    let mut vistos: HashMap<i64, usize> = HashMap::new();
    for (i, &x) in a.iter().enumerate() {
        if let Some(&p) = vistos.get(&(k - x)) {
            return Some((p, i));
        }
        vistos.insert(x, i);
    }
    None
}

pub fn tramos_con_suma(a: &[i64], k: i64) -> u64 {
    let mut veces: HashMap<i64, u64> = HashMap::new();
    veces.insert(0, 1);
    let (mut s, mut total) = (0, 0);
    for &x in a {
        s += x;
        if s == k { total += 1; }
        *veces.entry(s).or_insert(0) += 1;
    }
    total
}
