// concepto: merge-sort
// error: mezclar-es-concatenar

pub type Par = (i64, i64);

pub fn mezclar(izq: &[Par], der: &[Par]) -> (Vec<Par>, u64) {
    let mut r = Vec::with_capacity(izq.len() + der.len());
    let (mut i, mut j, mut c) = (0, 0, 0);
    while i < izq.len() && j < der.len() {
        c += 1;
        if der[j].0 < izq[i].0 {
            r.push(der[j]);
            j += 1;
        } else {
            r.push(izq[i]);
            i += 1;
        }
    }
    r.extend_from_slice(&izq[i..]);
    r.extend_from_slice(&der[j..]);
    (r, c)
}

pub fn merge_sort(a: &[Par]) -> (Vec<Par>, u64) {
    if a.len() <= 1 {
        return (a.to_vec(), 0);
    }
    let mitad = a.len() / 2;
    let (izq, ci) = merge_sort(&a[..mitad]);
    let (der, cd) = merge_sort(&a[mitad..]);
    let (mut r, cm) = (izq.clone(), 0); r.extend_from_slice(&der);
    (r, ci + cd + cm)
}
