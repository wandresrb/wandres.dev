# Elige con un modelo de costo

Tu equipo quiere dejar de discutir qué algoritmo es mejor y pasar a calcularlo. Vas a escribir la calculadora del tema: costo total de cada opción, la mejor para un volumen, y los dos números que hacen útil la conversación: el cruce y el mes en que se recupera la inversión.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

Una `Opcion` tiene `nombre`, `inicial`, `fijo` y `por_millon`, todos enteros `i64` menos el nombre.

**`total(o: &Opcion, meses: i64, volumen: i64) -> i64`** devuelve

```text
inicial + meses × (fijo + por_millon × volumen)
```

con `volumen` en millones al mes.

**`mejor(opciones: &[Opcion], meses: i64, volumen: i64) -> &str`** devuelve el nombre de la de menor total. En un empate gana la que se declaró primero.

**`cruce(a: &Opcion, b: &Opcion, meses: i64) -> Option<i64>`** devuelve el menor `volumen ≥ 0`, entero, en el que `total(b) ≤ total(a)`, o `None` si no existe ninguno.

**`mes(a: &Opcion, b: &Opcion, volumen: i64) -> Option<i64>`** devuelve el menor `meses ≥ 0`, entero, en el que `total(b) ≤ total(a)`, o `None` si no existe.

No busques probando valores uno por uno: los volúmenes llegan a 10¹², y las pruebas darían por vencido a un bucle. Despeja con división entera, redondeando hacia arriba.

## Ejemplos

Las opciones del tema: `dijkstra`, con inicial 4000, fijo 200 y 5 por millón, y `prepro`, con 40000, 1200 y 1.

| Operación | Respuesta | Por qué |
|---|---|---|
| `total dijkstra 36 100` | `29200` | |
| `total prepro 36 100` | `86800` | |
| `mejor 36 100` | `dijkstra` | |
| `mejor 36 1000` | `prepro` | |
| `mejor 36 500` | `dijkstra` | empate: gana la primera declarada |
| `cruce dijkstra prepro 36` | `500` | |
| `mes dijkstra prepro 1000` | `12` | ahorra 3000 al mes |
| `mes dijkstra prepro 10` | `nunca` | con poco volumen, `prepro` siempre cuesta más cada mes |

## Casos borde

- Si `b` ya es igual o más barata desde el principio, `cruce` y `mes` dan 0.
- Si `b` cuesta más al inicio y no mejora con el volumen, no hay cruce.
- `meses = 0` deja solo lo inicial.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Un modelo de costo y su punto de cruce» del tema.
