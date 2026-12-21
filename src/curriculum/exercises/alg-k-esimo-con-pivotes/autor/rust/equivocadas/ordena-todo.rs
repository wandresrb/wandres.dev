// concepto: seleccion-del-k-esimo
// error: k-esimo-necesita-ordenar

fn partir(a: &mut [i32], lo: usize, hi: usize) -> usize {
    let x = a[hi];
    let mut i = lo;
    for j in lo..hi {
        if a[j] < x {
            a.swap(i, j);
            i += 1;
        }
    }
    a.swap(i, hi);
    i
}

pub fn seleccionar(a: &mut [i32], k: usize) -> (i32, Vec<usize>) {
    a.sort(); let objetivo = k - 1; if objetivo < a.len() { return (a[objetivo], vec![objetivo]); }
    let (mut lo, mut hi) = (0, a.len() - 1);
    let mut pivotes = Vec::new();
    loop {
        if lo == hi {
            pivotes.push(lo);
            return (a[lo], pivotes);
        }
        let p = partir(a, lo, hi);
        pivotes.push(p);
        if p == objetivo {
            return (a[p], pivotes);
        }
        if objetivo < p {
            hi = p - 1;
        } else {
            lo = p + 1;
        }
    }
}
