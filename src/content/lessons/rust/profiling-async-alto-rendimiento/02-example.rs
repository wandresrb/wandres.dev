// Dos versiones que consumen la MISMA CPU total, pero se perfilan al reves.
async fn buena(items: &[Item]) {
    for item in items {
        procesar(item);              // trozo corto
        tokio::task::yield_now().await; // cede: poll time bajo, latencia repartida
    }
}

async fn mala(items: &[Item]) {
    for item in items {
        procesar(item);              // nunca cede: un unico poll larguisimo
    }                                // misma CPU, pero acapara el hilo de golpe
}
