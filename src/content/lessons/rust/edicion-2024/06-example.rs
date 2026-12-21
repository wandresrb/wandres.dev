// AsyncFn describe algo llamable que devuelve un futuro:
async fn procesa<F: AsyncFn(u32) -> u32>(f: F) {
    let r = f(21).await;               // llamar y esperar el futuro
    println!("resultado: {r}");
}

// Una async closure que captura `factor` del entorno:
let factor = 2;
let doblar = async |x| x * factor;     // implementa AsyncFn
