use kernel::sync::{new_mutex, Arc, Mutex};

#[pin_data]
struct Compartido {
    #[pin]
    estado: Mutex<u64>,
}

fn arrancar() -> Result<Arc<Compartido>> {
    let obj = Arc::pin_init(
        pin_init!(Compartido {
            estado <- new_mutex!(0),
        }),
        GFP_KERNEL,
    )?;
    let otra = obj.clone();       // +1 al contador, no copia el dato
    entregar_a_otro_contexto(otra);
    Ok(obj)                        // cuando la ultima Arc muera, se libera el dato
}
