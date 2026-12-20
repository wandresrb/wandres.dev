//! Colorear un grafo reduciendo a SAT. El solucionador está en `session.rs`.

/// El número de la variable «el vértice v tiene el color c».
pub fn variable(v: usize, c: usize, k: usize) -> i32 {
    (v * k + c + 1) as i32
}

/// Las tres familias de cláusulas del tema.
pub fn a_cnf(n: usize, aristas: &[(usize, usize)], k: usize) -> Vec<Vec<i32>> {
    // Escribe aquí: al menos un color, como mucho uno, y no el mismo en cada arista.
    let _ = (n, aristas, k);
    Vec::new()
}

/// El color de cada vértice: el primero con su variable cierta.
pub fn decodifica(modelo: &[bool], n: usize, k: usize) -> Vec<usize> {
    // Escribe aquí la traducción de vuelta.
    let _ = (modelo, k);
    vec![0; n]
}

/// El verificador del certificado: recorre las aristas una vez.
pub fn verifica(n: usize, aristas: &[(usize, usize)], k: usize, colores: &[usize]) -> bool {
    // Escribe aquí la comprobación.
    let _ = (n, aristas, k, colores);
    false
}
