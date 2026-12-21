async fn tarea() {
    let a = paso_uno().await;  // .await sondea el future de paso_uno hasta Ready
    paso_dos(a).await;         // y luego el de paso_dos
}
// Pero tarea() en si tampoco corre sola: hay que entregársela a un runtime.
// #[tokio::main] o un block_on son quienes hacen el primer poll de todo.
