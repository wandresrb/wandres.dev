//! El mayor y el menor con las comparaciones justas.

/// El mayor, el menor y las comparaciones entre valores.
pub fn mayor_y_menor(a: &[i64]) -> (i64, i64, u64) {
    // Escribe aquí el algoritmo por parejas. Esto lo hace por separado.
    let mut mayor = a[0];
    let mut menor = a[0];
    let mut c = 0;
    for &v in &a[1..] {
        c += 2;
        mayor = mayor.max(v);
        menor = menor.min(v);
    }
    (mayor, menor, c)
}

/// ⌈3n / 2⌉ − 2.
pub fn cota(n: u64) -> u64 {
    // Escribe aquí.
    let _ = n;
    0
}
