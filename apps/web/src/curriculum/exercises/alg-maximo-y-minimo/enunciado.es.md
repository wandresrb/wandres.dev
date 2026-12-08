# Mayor y menor en la cota

Hacer el mayor y el menor por separado cuesta unas `2n` comparaciones. El tema demostró que `⌈3n/2⌉ − 2` es lo mínimo posible y que comparar por parejas lo alcanza. Vas a escribir ese algoritmo y a contar las comparaciones, para comprobar que tu programa está exactamente en la cota.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`mayor_y_menor(a: &[i64]) -> (i64, i64, u64)`** devuelve el mayor, el menor y el número de comparaciones **entre valores de `a`**. `a` tiene al menos un valor. Cuenta solo las comparaciones de valores, no las de índices. Sigue este orden:

1. Si la longitud es par, compara `a[0]` con `a[1]`: una comparación, que inicia el mayor y el menor; sigue en la posición 2.
2. Si es impar, el mayor y el menor empiezan en `a[0]`, sin comparar; sigue en la posición 1.
3. Para cada pareja `a[i], a[i + 1]`: compáralos entre sí, compara el grande con el mayor y el pequeño con el menor. Son exactamente tres comparaciones por pareja.

**`cota(n: u64) -> u64`** devuelve `⌈3n / 2⌉ − 2`, con `n ≥ 1`. Para `n = 1` da 0: cuidado con restar en enteros sin signo.

## Ejemplos

| Operación | Respuesta | Por qué |
|---|---|---|
| `extremos 3 7 1 8 5 2` | `8 1 7` | es el ejemplo del tema |
| `extremos 4` | `4 4 0` | un valor, sin comparaciones |
| `extremos 2 9 4` | `9 2 3` | impar: una pareja |
| `extremos 5 5` | `5 5 1` | par: los iguales también se comparan |
| `cota 6` | `7` | |
| `cota 7` | `9` | |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Un adversario que responde sobre la marcha» del tema.
