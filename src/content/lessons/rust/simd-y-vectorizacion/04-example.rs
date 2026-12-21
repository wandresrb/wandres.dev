#![feature(portable_simd)]
use std::simd::f32x8;
use std::simd::num::SimdFloat;

// Producto punto vectorizado: procesa 8 carriles por vuelta.
fn producto_punto(a: &[f32], b: &[f32]) -> f32 {
    let mut acum = f32x8::splat(0.0);
    let (a8, cola_a) = a.as_chunks::<8>();     // bloques de 8 y el resto
    let (b8, cola_b) = b.as_chunks::<8>();

    for (x, y) in a8.iter().zip(b8) {
        acum += f32x8::from_array(*x) * f32x8::from_array(*y);
    }
    // reduce_sum colapsa los 8 carriles a un escalar.
    let mut total = acum.reduce_sum();

    // La cola: los elementos que no llenan un bloque de 8.
    for (x, y) in cola_a.iter().zip(cola_b) {
        total += x * y;
    }
    total
}
