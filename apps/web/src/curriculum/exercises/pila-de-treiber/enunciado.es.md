# Una pila de Treiber

Escribe una pila de Treiber con `AtomicPtr<Nodo>`, como en el tema. Tendrás que usar `unsafe`: `Box::into_raw` para crear un nodo, y leer a través del puntero.

- `push(x)`: crea el nodo y repite hasta que `compare_exchange` tenga éxito.
- `pop()`: repite hasta que tenga éxito o la pila esté vacía.

**Reclamación de memoria.** No liberes los nodos sacados: otro hilo podría estar leyéndolos, y evitar eso es la parte difícil. Déjalos sin liberar: como no reutilizas direcciones, tampoco hay ABA. Aquí basta, y hay que saber que en un programa real no.

La sesión lanza hilos reales con `carrera h n`: `h` hilos, y cada uno hace `n` veces un push de su número y un pop. Si tu CAS es correcto, los nodos sacados suman lo mismo que los metidos, y la sesión responde `ok`.

Usa `Ordering::AcqRel` en el éxito y `Ordering::Acquire` en la lectura y el fallo.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
