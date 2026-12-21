// concepto: quicksort
// error: la-particion-ordena-cada-lado

pub fn partir(a: &mut [i64], lo: usize, hi: usize) -> usize {
    let pivote = a[hi];
    let mut i = lo;
    for j in lo..hi {
        if a[j] <= pivote {
            a.swap(i, j);
            i += 1;
        }
    }
    a.swap(i, hi); a[lo..i].sort(); a[i + 1..=hi].sort();
    i
}

fn ordenar(a: &mut [i64], lo: usize, hi: usize, c: &mut u64) {
    if lo >= hi {
        return;
    }
    *c += (hi - lo) as u64;
    let p = partir(a, lo, hi);
    if p > lo {
        ordenar(a, lo, p - 1, c);
    }
    ordenar(a, p + 1, hi, c);
}

pub fn quicksort(a: &mut [i64]) -> u64 {
    let mut c = 0;
    if !a.is_empty() {
        ordenar(a, 0, a.len() - 1, &mut c);
    }
    c
}
