// concepto: heapsort
// error: construir-de-arriba-abajo

fn bajar(a: &mut [i32], mut i: usize, n: usize) {
    while 2 * i + 1 < n {
        let mut m = 2 * i + 1;
        if m + 1 < n && a[m + 1] > a[m] {
            m += 1;
        }
        if a[i] >= a[m] {
            return;
        }
        a.swap(i, m);
        i = m;
    }
}

pub fn construir(a: &mut [i32]) {
    let n = a.len();
    for i in 0..n / 2 {
        bajar(a, i, n);
    }
}

pub fn extraer(a: &mut [i32], fin: usize) {
    a.swap(0, fin);
    bajar(a, 0, fin);
}
