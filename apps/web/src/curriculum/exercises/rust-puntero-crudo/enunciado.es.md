# Dos posiciones a la vez

`dos_mut` recibe un slice y dos posiciones, `i` y `j`, y devuelve una referencia mutable a cada elemento. Con ellas, quien llama puede cambiar los dos a la vez:

```rust
let mut v = [10, 20, 30, 40];
let (a, b) = dos_mut(&mut v, 0, 3);
std::mem::swap(a, b);
```

Después de esas líneas, `v` vale `[40, 20, 30, 10]`.

Con referencias normales no compila, por la misma razón que `partir` en la clase: el compilador ve dos `&mut` al mismo slice y no sabe si `i` y `j` son distintas. Escríbela con un puntero crudo, como `partir`.

## Lo que tienes que sostener

Antes del bloque `unsafe`, decide qué tiene que ser cierto de `i` y de `j` para que las dos referencias sean válidas, y compruébalo. Si no se cumple, `dos_mut` entra en pánico antes de tocar la memoria. Así nadie que la llame desde código seguro puede provocar comportamiento indefinido, pase lo que pase.

| Llamada sobre `[1, 2, 3]` | Resultado |
|---|---|
| `dos_mut(&mut v, 2, 0)` | referencias a `3` y a `1` |
| `dos_mut(&mut v, 1, 1)` | pánico |
| `dos_mut(&mut v, 0, 3)` | pánico |

La biblioteca estándar trae `get_disjoint_mut`, que hace esto mismo y devuelve un `Result` en vez de entrar en pánico. Aquí no la uses: el ejercicio es escribir tú la prueba.

## Cómo se comprueba

Al guardar, la app corre `tests/public.rs`. Tres tests cambian los elementos a través de las referencias. Otros tres llaman con posiciones que no sirven y esperan un pánico, y después miran que el slice siga igual.
