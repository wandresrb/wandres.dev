// concepto: componentes-conexas
// error: dfs-desde-un-solo-origen

#[derive(Default)]
pub struct Piezas {
    pub arranques: Vec<usize>,
    pub comp: Vec<usize>,
}

pub fn componentes(n: usize, aristas: &[(usize, usize)]) -> Piezas {
    let mut vecinos = vec![Vec::new(); n];
    for &(a, b) in aristas {
        vecinos[a].push(b);
        vecinos[b].push(a);
    }
    let mut comp = vec![None; n];
    let mut arranques = Vec::new();
    for u in 0..n {
        if comp[u].is_some() || vecinos[u].is_empty() {
            continue;
        }
        let c = arranques.len();
        arranques.push(u);
        comp[u] = Some(c);
        let mut pila = vec![u];
        while let Some(x) = pila.pop() {
            for &v in &vecinos[x] {
                if comp[v].is_none() {
                    comp[v] = Some(c);
                    pila.push(v);
                }
            }
        }
    }
    Piezas { arranques, comp: comp.into_iter().map(|c| c.unwrap_or(0)).collect() }
}
