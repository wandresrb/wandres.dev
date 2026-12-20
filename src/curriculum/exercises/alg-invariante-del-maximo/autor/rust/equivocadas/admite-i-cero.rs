// concepto: invariante-de-bucle
// error: invariante-es-la-condicion-del-bucle

pub fn mayor(a: &[i32]) -> i32 {
    let mut m = a[0];
    let mut i = 1;
    while i < a.len() {
        if a[i] > m {
            m = a[i];
        }
        i += 1;
    }
    m
}

pub fn cumple_invariante(a: &[i32], i: usize, m: i32) -> bool {
    if i > a.len() {
        return false;
    }
    let trozo = &a[..i.max(1)];
    trozo.contains(&m) && trozo.iter().all(|&v| v <= m)
}
