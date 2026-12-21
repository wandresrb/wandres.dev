// Delito: un poll que no cede. Su poll time maximo sera enorme en la consola.
async fn agregar(datos: &[u64]) -> u64 {
    let mut acc = 0;
    for &x in datos {          // millones de iteraciones sin un solo await
        acc = acc.wrapping_add(fib(x)); // CPU pura: nunca cede el hilo
    }
    acc
}
