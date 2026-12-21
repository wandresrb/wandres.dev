//! Multiplicación de polinomios con la FFT recursiva.

use std::f64::consts::PI;
use std::ops::{Add, Mul, Sub};

/// Un número complejo.
#[derive(Clone, Copy, Debug)]
pub struct C {
    pub re: f64,
    pub im: f64,
}

impl C {
    pub fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    /// e^(2πi/n), la raíz principal de tamaño n.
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

/// Los valores de `a` en las potencias de `w`. La longitud de `a` es potencia de 2.
pub fn fft(a: &[C], w: C) -> Vec<C> {
    // Escribe aquí: pares, impares y mariposas.
    let _ = w;
    a.to_vec()
}

/// Los coeficientes del producto de `a` y `b`.
pub fn multiplica(a: &[i64], b: &[i64]) -> Vec<i64> {
    // Escribe aquí el plan: tamaño, transformar, multiplicar, invertir y redondear.
    vec![0; a.len() + b.len() - 1]
}
