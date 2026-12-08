// concepto: mochila
// error: el-estado-es-solo-el-objeto

fn tabla(capacidad: usize, objetos: &[(usize, u64)]) -> Vec<Vec<u64>> {
    let n = objetos.len();
    let mut v = vec![vec![0; capacidad + 1]; n + 1];
    for i in 1..=n {
        let (peso, valor) = objetos[i - 1];
        for c in 0..=capacidad {
            v[i][c] = v[i - 1][c];
            if peso <= c {
                v[i][c] = v[i][c].max(valor + v[i][c - peso]);
            }
        }
    }
    v
}

pub fn mejor_valor(capacidad: usize, objetos: &[(usize, u64)]) -> u64 {
    tabla(capacidad, objetos)[objetos.len()][capacidad]
}

pub fn elegidos(capacidad: usize, objetos: &[(usize, u64)]) -> Vec<usize> {
    let v = tabla(capacidad, objetos);
    let mut c = capacidad;
    let mut e = Vec::new();
    for i in (1..=objetos.len()).rev() {
        if v[i][c] != v[i - 1][c] {
            e.push(i - 1);
            c -= objetos[i - 1].0;
        }
    }
    e.reverse();
    e
}
