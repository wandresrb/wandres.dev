use tokio::runtime::Builder;

fn main() {
    let rt = Builder::new_multi_thread()
        .worker_threads(4)              // 4 hilos, no uno por nucleo
        .thread_name("mi-runtime")
        .enable_all()                   // E/S y timer; enable_io/enable_time por separado
        .build()
        .expect("no se pudo construir el runtime");

    let resultado = rt.block_on(async {
        let a = tokio::spawn(async { 20 });
        let b = tokio::spawn(async { 22 });
        a.await.unwrap() + b.await.unwrap()
    });

    println!("resultado: {resultado}");
    // al soltar rt aqui, el runtime se apaga y espera a sus hilos
}
