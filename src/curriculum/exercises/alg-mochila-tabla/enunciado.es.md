# Escribe la mochila 0-1

Tu equipo tiene 25 minutos de integración continua y una lista de pruebas. Cada prueba tarda unos minutos y atrapa cierto valor en errores. Quieres elegir el conjunto que más vale y cabe en la ventana, sin repetir ninguna. Es la mochila 0-1 del tema.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

```rust
pub fn mejor_valor(capacidad: usize, objetos: &[(usize, u64)]) -> u64
pub fn elegidos(capacidad: usize, objetos: &[(usize, u64)]) -> Vec<usize>
```

Cada objeto es `(peso, valor)`, y el peso es 1 o más. `mejor_valor` devuelve el mayor valor total sin pasar de `capacidad`. Cada objeto se toma una vez o ninguna.

`elegidos` devuelve las posiciones de los objetos de una selección óptima, de menor a mayor, contando desde 0. Para que la respuesta sea única, se obtiene subiendo por la tabla del tema: desde la última fila, el objeto `i` se elige si `v[i][c]` es distinto de `v[i − 1][c]`, y entonces se resta su peso a `c`.

La tabla es `v[i][c]`, el mejor valor con los primeros `i` objetos y capacidad `c`:

```text
v[0][c] = 0
v[i][c] = v[i − 1][c]                                  si el peso del objeto i no cabe en c
v[i][c] = mayor(v[i − 1][c], valor + v[i − 1][c − peso])   si cabe
```

## Ejemplos

| Capacidad | Objetos `peso:valor` | Mejor valor | Elegidos |
|---|---|---|---|
| 7 | `5:10 4:7 3:6` | 13 | `1 2` |
| 5 | `2:3 3:4 4:5` | 7 | `0 1` |
| 10 | `6:7 5:5 5:5` | 10 | `1 2` |
| 3 | `4:9` | 0 | ninguno |

En el primero, tomar primero lo más valioso daría 10. En el tercero, tomar primero lo de más valor por kilo daría 7.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

La capacidad llega a 25 y hay hasta 10 objetos.

## Casos que atrapan

- Una regla voraz por valor o por valor por kilo.
- Un estado que no recuerda la capacidad: nunca junta dos objetos.

Si falla, vuelve a la sección «El estado: objeto y presupuesto» del tema.
