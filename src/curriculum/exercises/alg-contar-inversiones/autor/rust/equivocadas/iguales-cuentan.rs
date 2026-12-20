// concepto: divide-y-venceras
// error: combinar-es-gratis

fn mezclar(izq: &[i64], der: &[i64]) -> (Vec<i64>, u64) {
    let mut salida = Vec::with_capacity(izq.len() + der.len());
    let (mut i, mut j, mut c) = (0, 0, 0u64);
    while i < izq.len() || j < der.len() {
        if j == der.len() || (i < izq.len() && izq[i] < der[j]) {
            salida.push(izq[i]);
            i += 1;
        } else {
            c += (izq.len() - i) as u64;
            salida.push(der[j]);
            j += 1;
        }
    }
    (salida, c)
}

fn contar(a: &[i64]) -> (Vec<i64>, u64) {
    if a.len() <= 1 {
        return (a.to_vec(), 0);
    }
    let m = a.len() / 2;
    let (izq, x) = contar(&a[..m]);
    let (der, y) = contar(&a[m..]);
    let (salida, c) = mezclar(&izq, &der);
    (salida, x + y + c)
}

pub fn inversiones(a: &[i64]) -> u64 {
    contar(a).1
}

pub fn cruzadas(a: &[i64]) -> u64 {
    if a.len() < 2 {
        return 0;
    }
    let m = a.len() / 2;
    let (izq, _) = contar(&a[..m]);
    let (der, _) = contar(&a[m..]);
    mezclar(&izq, &der).1
}
