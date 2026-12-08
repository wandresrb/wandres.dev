// concepto: aproximacion
// error: garantia-sin-cota-del-optimo

use std::collections::HashSet;

pub fn cobertura(aristas: &[(u32, u32)]) -> (Vec<u32>, usize) {
    let mut c = HashSet::new();
    let mut elegidas = 0;
    for &(u, v) in aristas {
        if !c.contains(&u) && !c.contains(&v) {
            c.insert(u);

            elegidas += 1;
        }
    }
    (c.into_iter().collect(), elegidas)
}
