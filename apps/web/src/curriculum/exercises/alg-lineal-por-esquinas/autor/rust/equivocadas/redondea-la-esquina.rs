// concepto: programacion-lineal
// error: redondear-da-el-entero-optimo

fn mcd(a: i128, b: i128) -> i128 {
    if b == 0 { a.abs() } else { mcd(b, a % b) }
}

pub fn maximo(c: (i64, i64), restricciones: &[(i64, i64, i64)]) -> (i64, i64) {
    let mut rectas: Vec<(i128, i128, i128)> =
        restricciones.iter().map(|&(a, b, e)| (a as i128, b as i128, e as i128)).collect();
    rectas.push((-1, 0, 0));
    rectas.push((0, -1, 0));
    let (c0, c1) = (c.0 as i128, c.1 as i128);
    let mut mejor: Option<(i128, i128)> = None;
    for i in 0..rectas.len() {
        for j in i + 1..rectas.len() {
            let (a1, b1, e1) = rectas[i];
            let (a2, b2, e2) = rectas[j];
            let mut d = a1 * b2 - a2 * b1;
            if d == 0 {
                continue;
            }
            let mut xn = e1 * b2 - e2 * b1;
            let mut yn = a1 * e2 - a2 * e1;
            if d < 0 {
                d = -d;
                xn = -xn;
                yn = -yn;
            }
            if rectas.iter().all(|&(a, b, e)| a * xn + b * yn <= e * d) {
                let v = (c0 * (xn / d) + c1 * (yn / d)) * d;
                let gana = match mejor {
                    None => true,
                    Some((p, q)) => v * q > p * d,
                };
                if gana {
                    mejor = Some((v, d));
                }
            }
        }
    }
    let (p, q) = mejor.unwrap_or((0, 1));
    let g = mcd(p, q).max(1);
    ((p / g) as i64, (q / g) as i64)
}
