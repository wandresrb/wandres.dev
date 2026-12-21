// A espera hueco en el canal hacia B; B espera hueco en el canal hacia A.
tx_a_b.send(msg).await.unwrap(); // se bloquea si el buffer de B esta lleno
// ... y simetricamente en la otra tarea. Ciclo cerrado, nadie drena.
