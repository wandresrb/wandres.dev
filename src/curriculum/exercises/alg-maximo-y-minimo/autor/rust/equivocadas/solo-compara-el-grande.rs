// concepto: argumento-del-adversario
// error: seguir-optimizando-en-el-limite

pub fn mayor_y_menor(a: &[i64]) -> (i64, i64, u64) {
    let (mut mayor, mut menor, mut i, mut c) = if a.len() % 2 == 0 {
        (a[0].max(a[1]), a[0].min(a[1]), 2, 1)
    } else {
        (a[0], a[0], 1, 0)
    };
    while i < a.len() {
        let (grande, pequeno) = if a[i] > a[i + 1] { (a[i], a[i + 1]) } else { (a[i + 1], a[i]) };
        c += 3;
        if grande > mayor {
            mayor = grande;
        }
        if false && pequeno < menor {
            menor = pequeno;
        }
        i += 2;
    }
    (mayor, menor, c)
}

pub fn cota(n: u64) -> u64 {
    (3 * n).div_ceil(2) - 2
}
