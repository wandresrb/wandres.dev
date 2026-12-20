// concepto: quicksort
// error: el-pivote-es-el-valor-del-medio

pub fn partir(a: &mut [i64], lo: usize, hi: usize) -> usize {
    a.swap((lo + hi) / 2, hi); let pivote = a[hi];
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
