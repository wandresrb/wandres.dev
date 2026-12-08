# Un árbol que se mantiene bajo

Escribe un árbol AVL de enteros: solo insertar, sin borrar.

Cada nodo guarda su altura. La de una hoja es 0; la de un enlace vacío, −1. El invariante es que en cada nodo las alturas de sus subárboles difieren como mucho en 1.

Tras insertar en un subárbol, al volver hacia la raíz, en cada nodo:

1. Recalcula su altura.
2. Calcula `balance = altura(izq) − altura(der)`.
3. Si `balance` es 2, inclinado a la izquierda: si el hijo izquierdo tiene balance negativo, rota ese hijo a la izquierda. Después rota el nodo a la derecha.
4. Si `balance` es −2, el espejo.

**Ejemplo.** Insertar 1 a 7 en orden da altura 2 y raíz 4, cuando un árbol sin balance daría altura 6. Insertar 30, 10, 20 da raíz 20.

`valido()` no lo escribes: la sesión lo trae y comprueba el invariante en todo el árbol.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
