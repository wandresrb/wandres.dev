// concepto: caso-y-cota
// error: no-distingue-mejor-promedio-peor

pub fn repetidos(a: &[i64]) -> (bool, u64) {
    let mut c = 0;
    for i in 0..a.len() {
        for j in i + 1..a.len() {
            c += 1;
            if a[i] == a[j] {
                return (true, (a.len() as u64) * (a.len() as u64 - 1) / 2);
            }
        }
    }
    (false, c)
}

pub fn mejor_caso(n: u64) -> u64 {
    if n >= 2 { 1 } else { 0 }
}

pub fn peor_caso(n: u64) -> u64 {
    if n == 0 { 0 } else { n * (n - 1) / 2 }
}
