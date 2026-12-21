// SÍNTOMA: clonar un buffer grande en cada iteración solo para leerlo.
fn total_mal(datos: &Vec<Vec<i32>>) -> i32 {
    let mut suma = 0;
    for fila in datos.clone() {   // clona TODO el Vec de Vecs en cada llamada
        suma += fila.iter().sum::<i32>();
    }
    suma
}

// CURA: prestar en vez de duplicar. Cero asignaciones.
fn total_bien(datos: &[Vec<i32>]) -> i32 {
    let mut suma = 0;
    for fila in datos {           // itera por referencia: solo mira
        suma += fila.iter().sum::<i32>();
    }
    suma
}
