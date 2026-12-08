// concepto: fft
// error: tamano-sin-margen

use std::f64::consts::PI;
use std::ops::{Add, Mul, Sub};

#[derive(Clone, Copy, Debug)]
pub struct C {
    pub re: f64,
    pub im: f64,
}

impl C {
    pub fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    pub fn raiz(n: usize) -> Self {
        let angulo = 2.0 * PI / n as f64;
        Self::new(angulo.cos(), angulo.sin())
    }

    pub fn conjugado(self) -> Self {
        Self::new(self.re, -self.im)
    }
}

impl Add for C {
    type Output = C;
    fn add(self, o: C) -> C {
        C::new(self.re + o.re, self.im + o.im)
    }
}

impl Sub for C {
    type Output = C;
    fn sub(self, o: C) -> C {
        C::new(self.re - o.re, self.im - o.im)
    }
}

impl Mul for C {
    type Output = C;
    fn mul(self, o: C) -> C {
        C::new(self.re * o.re - self.im * o.im, self.re * o.im + self.im * o.re)
    }
}

pub fn fft(a: &[C], w: C) -> Vec<C> {
    let n = a.len();
    if n == 1 {
        return a.to_vec();
    }
    let pares: Vec<C> = a.iter().step_by(2).copied().collect();
    let impares: Vec<C> = a.iter().skip(1).step_by(2).copied().collect();
    let p = fft(&pares, w * w);
    let i = fft(&impares, w * w);
    let mut r = vec![C::new(0.0, 0.0); n];
    let mut t = C::new(1.0, 0.0);
    for k in 0..n / 2 {
        r[k] = p[k] + t * i[k];
        r[k + n / 2] = p[k] - t * i[k];
        t = t * w;
    }
    r
}

pub fn multiplica(a: &[i64], b: &[i64]) -> Vec<i64> {
    let largo = a.len() + b.len() - 1;
    let n = a.len().max(b.len()).next_power_of_two();
    let relleno = |v: &[i64]| -> Vec<C> {
        let mut c: Vec<C> = v.iter().map(|&x| C::new(x as f64, 0.0)).collect();
        c.resize(n, C::new(0.0, 0.0));
        c
    };
    let w = C::raiz(n);
    let fa = fft(&relleno(a), w);
    let fb = fft(&relleno(b), w);
    let producto: Vec<C> = fa.iter().zip(&fb).map(|(&x, &y)| x * y).collect();
    let r = fft(&producto, w.conjugado());
    let mut s: Vec<i64> = r.iter().map(|z| (z.re / n as f64).round() as i64).collect(); s.resize(largo, 0); s
}
