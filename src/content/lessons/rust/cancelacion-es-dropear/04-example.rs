struct Guardia;
impl Drop for Guardia {
    fn drop(&mut self) { println!("limpieza"); } // ESTO corre al cancelar
}

async fn tarea() {
    let _g = Guardia;          // vivo a traves del await
    algo().await;              // si se cancela AQUI...
    println!("terminado");     // ...esta linea NO corre
} // ...pero _g se dropea: se imprime "limpieza"
