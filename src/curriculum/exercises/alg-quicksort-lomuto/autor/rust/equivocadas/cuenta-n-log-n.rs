// concepto: quicksort
// error: quicksort-siempre-n-log-n

pub fn partir(a: &mut [i64], lo: usize, hi: usize) -> usize {
    let pivote = a[hi];
    let mut i = lo;
    for j in lo..hi {
        if a[j] <= pivote {
            a.swap(i, j);
            i += 1;
        }
    }
    a.swap(i, hi);
    i
}

fn ordenar(a: &mut [i64], lo: usize, hi: usize, c: &mut u64) {
    if lo >= hi {
        return;
    }
    *c += ((hi - lo + 1).ilog2() as u64).max(1) * 1;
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
