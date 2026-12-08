// concepto: invariante-de-bucle
// error: invariante-cierto-pero-insuficiente

pub fn mayor(a: &[i32]) -> i32 {
    let mut m = 0;
    let mut i = 0;
    while i < a.len() {
        if a[i] > m {
            m = a[i];
        }
        i += 1;
    }
    m
}

pub fn cumple_invariante(a: &[i32], i: usize, m: i32) -> bool {
    if i == 0 || i > a.len() {
        return false;
    }
    let trozo = &a[..i];
    trozo.contains(&m) && trozo.iter().all(|&v| v <= m)
}
