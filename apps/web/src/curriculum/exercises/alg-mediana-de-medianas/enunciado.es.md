# El pivote que nunca falla

Tu servicio recibe datos de clientes que no controlas, y uno de ellos podría enviar la entrada exacta que arruina un pivote elegido con una regla fija. Quieres un k-ésimo con garantía de peor caso, sin azar. Vas a escribir la mediana de medianas.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`pivote_seguro(a: &[i32]) -> i32`** con `a` no vacío:

1. parte `a` en grupos de 5 seguidos, en el orden dado; el último puede tener menos;
2. toma la mediana baja de cada grupo: en un grupo de `m` valores ordenados, el de la posición `(m − 1) / 2`, con división entera;
3. devuelve la mediana baja de esa lista de medianas. Tiene que ser el mismo valor que daría ordenarla; calcúlala con `seleccionar_seguro`, como en el tema.

**`seleccionar_seguro(a: &[i32], k: usize) -> i32`** devuelve el k-ésimo menor, con `k` desde 1. Con 5 valores o menos, ordena y lee. Si no, usa `pivote_seguro` y reparte en tres listas: menores, iguales y mayores que el pivote. Sigue por la que contiene la posición `k`. Los repetidos son válidos, y por eso hacen falta las tres listas.

## Ejemplos

| Operación | Resultado | Por qué |
|---|---|---|
| `pivote` de `12 3 25 7 18 30 1 22 9 15 27 5 20 11 28 2 16 24 8 13` | 13 | medianas 12, 15, 20, 13 |
| `pivote` de `4 1 3` | 3 | un solo grupo |
| `pivote` de `5 1 2 4 3 9 7` | 3 | medianas 3 y 7; la baja es 3 |
| `sel 10` sobre el primer array | 13 | el 10.º menor de esos 20 |
| `sel 1` de `5 5 5 5 5 5 5` | 5 | solo repetidos |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

La prueba grande incluye arrays ya ordenados, al revés y con muchos repetidos, que son los que arruinarían un pivote fijo. Siempre `1 ≤ k ≤ longitud(a)`.

Si falla, vuelve a la sección «La mediana de medianas: tiempo lineal garantizado» del tema.
