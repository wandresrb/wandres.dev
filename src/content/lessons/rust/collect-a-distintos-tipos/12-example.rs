struct Promedio {
    media: f64,
    n: usize,
}

impl FromIterator<f64> for Promedio {
    fn from_iter<I: IntoIterator<Item = f64>>(iter: I) -> Self {
        let mut suma = 0.0;
        let mut n = 0;
        for x in iter {
            suma += x;
            n += 1;
        }
        let media = if n == 0 { 0.0 } else { suma / n as f64 };
        Promedio { media, n }
    }
}

let p: Promedio = [2.0, 4.0, 6.0].into_iter().collect();
assert_eq!(p.media, 4.0);
assert_eq!(p.n, 3);
