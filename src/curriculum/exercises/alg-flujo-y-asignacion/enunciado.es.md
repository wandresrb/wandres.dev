# Flujo, corte y asignación

Una empresa reparte turnos entre su gente. El programa actual asigna a cada persona el primer turno libre, y cada semana queda algún turno sin cubrir aunque había una forma de cubrirlos todos. Vas a escribir la pieza correcta: el flujo máximo con red residual, el corte que lo demuestra y la asignación construida sobre el flujo.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

```rust
pub fn flujo_maximo(n: usize, s: usize, t: usize, aristas: &[(usize, usize, i64)]) -> i64
pub fn lado_del_origen(n: usize, s: usize, t: usize, aristas: &[(usize, usize, i64)]) -> Vec<usize>
pub fn asignacion_maxima(personas: usize, turnos: usize, pares: &[(usize, usize)]) -> i64
```

- **`flujo_maximo`** devuelve el valor del flujo máximo de `s` a `t`. Los vértices van de 0 a `n − 1`, y cada arista `(u, v, c)` va de `u` a `v` con capacidad `c ≥ 0`. Puede haber aristas repetidas y aristas en sentidos opuestos. `s` y `t` son distintos.
- **`lado_del_origen`** calcula el flujo máximo y devuelve, de menor a mayor, los vértices alcanzables desde `s` en la red residual final. Ese es el lado `S` del corte que certifica el máximo. Contiene a `s` y nunca a `t`.
- **`asignacion_maxima`** devuelve cuántos pares persona-turno se pueden formar como máximo. Cada persona hace un turno como mucho y cada turno lo cubre una persona como mucho. `(p, q)` significa que la persona `p` puede hacer el turno `q`. Construye la red del tema y usa tu flujo.

Usa solo la biblioteca estándar. Recuerda las dos líneas de actualización: restar en el sentido del camino y sumar en el contrario.

## Ejemplos

La red del tema tiene los vértices `s = 0`, `a = 1`, `b = 2`, `t = 3`:

| Llamada | Resultado |
|---|---|
| `flujo_maximo` con `(0,1,3) (0,2,2) (1,2,3) (1,3,2) (2,3,2)` | 4 |
| `lado_del_origen` con esa misma red | `[0, 1, 2]` |
| `asignacion_maxima(2, 1, [(0,0), (1,0)])` | 1 |
| `asignacion_maxima(2, 2, [(0,0), (0,1), (1,0)])` | 2 |
| `asignacion_maxima(3, 3, [(0,0), (0,1), (1,0), (2,1), (2,2)])` | 3 |

El último es el de Ana, Beto y Cami. Un voraz da 2.

## Casos borde

- Sin aristas, o sin camino de `s` a `t`: el flujo es 0 y `S` solo tiene lo alcanzable desde `s`.
- `pares` vacío: la asignación es 0.
- Capacidades 0: la arista no deja pasar nada.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Hay hasta 60 vértices, 400 aristas y capacidades de hasta 1000.

Si falla el flujo, vuelve a «Empujar por una red y poder arrepentirse». Si falla el corte, a «El corte que demuestra el máximo». Si falla la asignación, a «Asignar es empujar flujo».
