// concepto: distancia-de-edicion
// error: edicion-por-caracteres-no-por-prefijos

#[derive(Clone, Copy)]
pub enum Op {
    Copiar(u8),
    Sustituir(u8, u8),
    Borrar(u8),
    Insertar(u8),
}

fn tabla(a: &[u8], b: &[u8]) -> Vec<Vec<usize>> {
    let (n, m) = (a.len(), b.len());
    let mut d = vec![vec![0; m + 1]; n + 1];
    for i in 0..=n {
        d[i][0] = i;
    }
    for j in 0..=m {
        d[0][j] = j;
    }
    for i in 1..=n {
        for j in 1..=m {
            let costo = usize::from(a[i - 1] != b[j - 1]);
            d[i][j] = (d[i - 1][j - 1] + costo)
                .min(d[i - 1][j] + 1)
                .min(d[i][j - 1] + 1);
        }
    }
    d
}

pub fn distancia(a: &[u8], b: &[u8]) -> usize {
    a.iter().zip(b).filter(|(x, y)| x != y).count() + a.len().abs_diff(b.len())
}

pub fn diff(a: &[u8], b: &[u8]) -> Vec<Op> {
    let d = tabla(a, b);
    let (mut i, mut j) = (a.len(), b.len());
    let mut ops = Vec::new();
    while i > 0 || j > 0 {
        if i > 0 && j > 0 && a[i - 1] == b[j - 1] && d[i][j] == d[i - 1][j - 1] {
            ops.push(Op::Copiar(a[i - 1]));
            i -= 1;
            j -= 1;
        } else if i > 0 && j > 0 && d[i][j] == d[i - 1][j - 1] + 1 {
            ops.push(Op::Sustituir(a[i - 1], b[j - 1]));
            i -= 1;
            j -= 1;
        } else if i > 0 && d[i][j] == d[i - 1][j] + 1 {
            ops.push(Op::Borrar(a[i - 1]));
            i -= 1;
        } else {
            ops.push(Op::Insertar(b[j - 1]));
            j -= 1;
        }
    }
    ops.reverse();
    ops
}
