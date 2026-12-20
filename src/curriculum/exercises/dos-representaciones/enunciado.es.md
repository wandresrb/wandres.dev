# La misma secuencia, dos representaciones

Vas a escribir dos estructuras con la misma interfaz y comprobar con números que cuestan distinto.

`EnArray` guarda los valores en un `Vec<i32>`. `EnLista` guarda nodos enlazados por índices: un `Vec<Nodo>` donde cada nodo tiene su valor y el índice del siguiente, con `cabeza` apuntando al primero. Ya están declaradas.

Las dos implementan el trait `Secuencia`:

- `agregar(v)` pone `v` al final.
- `leer(i)` devuelve el valor de la posición `i`, o `None` si no existe.
- `quitar_primero()` quita y devuelve el valor de la posición 0, o `None` si está vacía.
- `pasos()` devuelve los pasos acumulados desde que se creó.

**Cómo se cuentan los pasos.** Esto es lo que se comprueba.

| Operación | `EnArray` | `EnLista` |
|---|---|---|
| `leer(i)` válida | suma 1 | suma `i` (los saltos) |
| `quitar_primero` con n valores | suma n − 1 (los desplazamientos) | suma 1 |
| `agregar` | suma 0 | suma 0 |

Una llamada que devuelve `None` no suma nada.

**Ejemplo.** En `EnArray`, tras agregar 5, 6 y 7: `leer(2)` da 7 y suma 1; `quitar_primero` da 5 y suma 2; `pasos` da 3. En `EnLista`, los mismos pasos dan: `leer(2)` suma 2; `quitar_primero` suma 1; `pasos` da 3. Con otra mezcla de operaciones los números se separan, y eso es lo que muestra la prueba.

**Pista para la lista.** Para que `agregar` no recorra todo, guarda también `ultimo`, el índice del último nodo. Nadie lo pide, pero sin él escribirías un recorrido innecesario. Los nodos quitados pueden quedarse en el `Vec`: no hace falta reutilizarlos.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
