# Sube la escalera guardando

En el tema contaste las maneras de subir una escalera. Aquí la escalera tiene una regla más, que es la que hace interesante el problema: **no puedes dar dos pasos seguidos del mismo tamaño**. Eso cambia qué es un subproblema, y una memoización descuidada dará un número incorrecto.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

```rust
pub fn formas(n: usize, pasos: &[usize]) -> (u64, usize)
```

- `n`: los peldaños por subir, de 0 a 26.
- `pasos`: los tamaños de paso permitidos, todos distintos y mayores que 0.
- Devuelve las maneras de subir exactamente `n` peldaños sin dos pasos seguidos iguales, y cuántos subproblemas se resolvieron.

## Qué es un subproblema aquí

Para decidir el siguiente paso hace falta saber dos cosas: cuántos peldaños quedan y cuál fue el paso anterior. Un subproblema es ese par, `(restantes, ultimo)`, con `ultimo = 0` al empezar.

- Si `restantes` es 0, ya subiste: hay 1 manera. No se guarda ni se cuenta.
- Si no, suma las maneras de cada paso `p` que cabe y es distinto de `ultimo`, desde `(restantes − p, p)`.

**El segundo número es la cantidad de pares distintos con `restantes` mayor que 0 alcanzados desde `(n, 0)`.** Es lo que queda en tu memoria al terminar. Sin guardar, el programa los calcularía muchas veces.

## Ejemplos

| `n` | `pasos` | Maneras | Subproblemas | Maneras concretas |
|---|---|---|---|---|
| 0 | 1, 2 | 1 | 0 | no hacer nada |
| 4 | 1, 2 | 1 | 5 | 1+2+1 |
| 5 | 1, 2, 3 | 4 | 8 | 1+3+1, 2+1+2, 2+3, 3+2 |
| 3 | 2 | 0 | 2 | ninguna: 2 y luego no queda paso |
| 6 | 1, 2, 3 | 8 | 11 | |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

## Casos que atrapan

- Guardar solo por `restantes`: mezcla subproblemas distintos, porque desde 3 peldaños con último paso 1 hay opciones distintas que con último paso 2.
- No guardar: las maneras salen bien y el segundo número no.

Si falla, vuelve a la sección «Resolver cada subproblema una vez» del tema.
