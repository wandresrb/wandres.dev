use std::sync::Mutex;

pub struct Contador(pub Mutex<u32>);

// al construir
.manage(Contador(Mutex::new(0)))

#[tauri::command]
async fn incrementar(c: tauri::State<'_, Contador>) -> Result<u32, ErrorPayload> {
    let mut n = c.0.lock().unwrap();   // el cerrojo se toma…
    *n += 1;
    Ok(*n)
}                                       // …y se suelta aquí, al acabar el bloque
