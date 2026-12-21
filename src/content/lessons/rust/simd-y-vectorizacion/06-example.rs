#[cfg(target_arch = "x86_64")]
fn suma_slices(a: &[f32], b: &[f32], out: &mut [f32]) {
    if is_x86_feature_detected!("avx2") {
        // SEGURO: solo llegamos aqui si la CPU tiene AVX2.
        unsafe { suma_avx2(a, b, out) }
    } else {
        // Camino de respaldo escalar (o portable_simd) para el resto.
        for ((x, y), o) in a.iter().zip(b).zip(out) { *o = x + y; }
    }
}

#[cfg(target_arch = "x86_64")]
#[target_feature(enable = "avx2")]
unsafe fn suma_avx2(a: &[f32], b: &[f32], out: &mut [f32]) {
    // ... intrinsics de core::arch::x86_64: control total, cero portabilidad
}
