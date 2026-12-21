// Buffer overflow: el acceso a un slice comprueba limites. El desborde
// se vuelve un panic controlado, no una corrupcion silenciosa contigua.
let x = registros[i];          // panic si i >= len, jamas comportamiento indefinido

// Data race: compartir un dato entre CPUs exige que su tipo sea `Sync`.
// Si no lo es, el programa concurrente ni siquiera compila.
fn en_otra_cpu(d: &Contador) { /* ... */ }   // solo valido si Contador es Sync
