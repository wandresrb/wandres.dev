// concepto: aproximacion
// error: heuristica-es-aproximacion

use std::collections::HashSet;

pub fn cobertura(aristas: &[(u32, u32)]) -> (Vec<u32>, usize) {
    let mut c = HashSet::new();
    let mut elegidas = 0;
    let mut pendientes: Vec<(u32, u32)> = aristas.to_vec(); while !pendientes.is_empty() { let mut grado = std::collections::BTreeMap::new(); for &(u, v) in &pendientes { *grado.entry(u).or_insert(0) += 1; *grado.entry(v).or_insert(0) += 1; } let mejor = grado.iter().map(|(&x, &g)| (g, std::cmp::Reverse(x))).max().unwrap().1.0; c.insert(mejor); elegidas += 1; pendientes.retain(|&(u, v)| u != mejor && v != mejor); } for &(u, v) in &[] as &[(u32, u32)] {
        if !c.contains(&u) && !c.contains(&v) {
            c.insert(u);
            c.insert(v);
            elegidas += 1;
        }
    }
    (c.into_iter().collect(), elegidas)
}
