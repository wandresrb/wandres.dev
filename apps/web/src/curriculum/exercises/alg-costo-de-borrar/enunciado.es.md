# El costo de quitar valores

Un servicio guarda sus eventos en un array y limpia los de un tipo con `remove` dentro de un bucle. Funciona, y aun así la limpieza tarda minutos. Vas a contar exactamente dónde se va el trabajo, comparando esa forma con compactar en una pasada.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`. Todos los valores de entrada son enteros y el array no se modifica fuera de tus funciones.

**`quitar(a: &[i64], x: i64) -> Vec<i64>`** devuelve el array sin ninguna aparición de `x`, con los demás valores en su orden original.

**`movimientos_uno_a_uno(a: &[i64], x: i64) -> u64`** cuenta los valores movidos por este programa, sin contar la búsqueda del valor:

```text
mientras a contiene x:
    i ← posición de la primera aparición de x
    borrar la posición i                  # mueve longitud(a) − i − 1 valores
```

La longitud y las posiciones son las del array **en ese momento**, no las del original.

**`escrituras_compactando(a: &[i64], x: i64) -> u64`** cuenta las escrituras de este programa, en el que cada valor distinto de `x` se escribe una vez:

```text
escribir_en ← 0
para cada v en a:
    si v ≠ x:
        a[escribir_en] ← v
        escribir_en ← escribir_en + 1
```

## Ejemplos

Con `a = [0, 5, 0, 7, 0, 0, 2]` y `x = 0`:

| Función | Resultado | Por qué |
|---|---|---|
| `quitar` | `[5, 7, 2]` | sin ceros, en orden |
| `movimientos_uno_a_uno` | 13 | 6 + 4 + 2 + 1, como en el tema |
| `escrituras_compactando` | 3 | se quedan tres valores |

Casos borde: si `x` no aparece, se mueven 0 valores y se hacen `longitud(a)` escrituras. Un array vacío da 0 y 0. Si todo es `x`, `quitar` devuelve un array vacío.

El costo máximo de un borrado no es el total: con `[0, 0, 0, 1]` son 3 + 2 + 1 = 6, no 3. Y borrar en la posición `i` mueve `longitud(a) − i − 1` valores, no `longitud(a) − i`: el valor borrado no se mueve.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Los arrays tienen hasta 2000 valores.

Si falla, vuelve a la sección «Sumar lo que cuesta cada operación» del tema.
