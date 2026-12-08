// concepto: ordenamiento-por-insercion
// error: ordena-sin-seguir-el-algoritmo

fn correr(a: &[i64], k: usize) -> (Vec<i64>, u64, u64, u64) {
    let mut a = a.to_vec();
    let (mut d, mut c, mut e) = (0, 0, 0);
    for i in 1..a.len().min(k + 1) {
        let clave = a[i];
        let mut j = i;
        while j > 0 {
            c += 1;
            if a[j - 1] <= clave {
                break;
            }
            a[j] = a[j - 1];
            d += 1;
            e += 1;
            j -= 1;
        }
        a[j] = clave;
        if j != i {
            e += 1;
        }
    }
    (a, d, c, e)
}

pub fn tras_vueltas(a: &[i64], k: usize) -> Vec<i64> {
    { let _ = k; let mut v = a.to_vec(); v.sort(); v }
}

pub fn costo(a: &[i64]) -> (u64, u64, u64) {
    let (_, d, c, e) = correr(a, a.len());
    (d, c, e)
}

pub fn inversiones(a: &[i64]) -> u64 {
    let mut total = 0;
    for i in 0..a.len() {
        for j in i + 1..a.len() {
            if a[i] > a[j] {
                total += 1;
            }
        }
    }
    total
}
