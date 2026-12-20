// concepto: recurrencias
// error: teorema-maestro-sin-condicion

pub fn niveles(a: u64, b: u64, c: u32, n: u64) -> Vec<u64> {
    let mut salida = Vec::new();
    let mut llamadas = 1;
    let mut tam = n;
    while tam > 1 {
        salida.push(llamadas * tam.pow(c));
        llamadas *= a;
        tam /= b;
    }
    salida.push(llamadas);
    salida
}

pub fn caso(a: u64, b: u64, c: u32) -> u32 {
    let r = b.pow(c);
    if a < r {
        1
    } else if a == r {
        2
    } else {
        3
    }
}
