# Un Vec mínimo con su API segura

`VecMinimo<T>` guarda sus valores en un bloque que pide con `std::alloc`. Tiene tres campos privados:

```rust
pub struct VecMinimo<T> {
    ptr: *mut T,
    cap: usize,
    len: usize,
}
```

Su invariante, el de la clase:

1. Si `cap` es mayor que 0, `ptr` apunta a un bloque pedido para `cap` valores de `T`. Si `cap` es 0, no hay bloque.
2. `len` no pasa de `cap`.
3. Los lugares de `0` a `len` tienen un valor. Los de `len` a `cap` no cuentan.

Cada método se apoya en él y lo deja cierto al terminar.

## Lo que hay que escribir

`len` y `capacity` ya están. `crecer`, `push` y `pop` están en la clase, en el paso «push y pop sin romper el invariante». Escribe en `src/lib.rs`:

- **`new()`**: sin bloque, con `ptr` nulo y `cap` 0. Entra en pánico si `T` ocupa 0 bytes, como `()`.
- **`push(valor)`**: si no cabe, la capacidad pasa de 0 a 4 y después se duplica: 4, 8, 16…
- **`pop()`**: el último valor, o `None` si está vacío.
- **`get(i)` y `get_mut(i)`**: una referencia al valor `i`, o `None` si `i >= len`.
- **`insert(i, valor)`**: mete `valor` en la posición `i` y corre a la derecha los que estaban desde `i`. Entra en pánico si `i > len`.
- **`remove(i)`**: saca y devuelve el valor de la posición `i`, y corre a la izquierda los de después. Entra en pánico si `i >= len`.
- **`as_slice()`**: los `len` valores como `&[T]`.
- **`Drop`**: suelta cada valor y devuelve el bloque.

Ningún método público puede llevar a comportamiento indefinido, con ningún argumento ni ningún `T`. Los pánicos ocurren antes de tocar la memoria: después de uno, el `VecMinimo` sigue igual.

## Ejemplos

| Pasos | Resultado |
|---|---|
| `push` de 1, 2 y 3 | `len()` 3, `capacity()` 4, `get(3)` es `None` |
| `push` de 9 valores | capacidades 4, 4, 4, 4, 8, 8, 8, 8, 16 |
| `[1, 2, 4]` e `insert(2, 3)` | `[1, 2, 3, 4]` |
| `[1, 2, 3, 4]` y `remove(1)` | devuelve 2 y queda `[1, 3, 4]` |
| `VecMinimo::<()>::new()` | pánico |

## Casos que suelen fallar

- `get` que compara con `cap` en vez de `len` devuelve una referencia a un lugar sin valor.
- `slice::from_raw_parts` pide un puntero que no sea nulo, aunque el largo sea 0. Un `VecMinimo` sin bloque devuelve `&[]` en `as_slice`.
- Escribir con `=` en un lugar sin valor suelta primero lo que había, que es basura. Usa `ptr::write`.
- Un `Drop` que solo devuelve el bloque deja sin soltar los valores. Uno que los suelta y además deja que `pop` los entregue, los suelta dos veces.
- `realloc` recibe el tamaño nuevo en bytes, no en valores.

## Cómo se comprueba

Al guardar, la app corre `tests/public.rs`, en dos grupos. `rust_unsafe_e_invariantes` mira el invariante: el orden de `push` y `pop`, la capacidad, `insert` y `remove` con números y con `String`, y que cada valor se suelte una sola vez, contado con `Rc::strong_count`. `rust_api_segura` mira el borde: posiciones fuera de `len`, pánicos que dejan todo como estaba y el tipo `()`.

Si falla, vuelve a los pasos «Un Vec propio: tres campos y un invariante» y «Tu Vec mínimo, con su API segura».
