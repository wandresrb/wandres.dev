# La menor velocidad que alcanza

Un almacén debe descargar varias pilas de cajas antes de que salga el camión. Una persona descarga `k` cajas por hora, se dedica a una pila a la vez y, si acaba una pila antes de terminar la hora, espera a la hora siguiente. Quieren contratar la menor velocidad que termine a tiempo, y probar velocidades una por una es demasiado lento.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`horas(pilas: &[u64], k: u64) -> u64`** devuelve las horas que tarda la velocidad `k ≥ 1`: la suma de `⌈p / k⌉` para cada pila `p`.

**`menor_velocidad(pilas: &[u64], h: u64) -> (u64, Vec<u64>)`** devuelve la menor velocidad `k ≥ 1` con `horas(pilas, k) ≤ h`, y la lista de las velocidades consultadas, en orden. Usa exactamente el algoritmo del tema:

```text
lo ← 1
hi ← la pila mayor
mientras lo < hi:
    mid ← lo + (hi − lo) / 2          # división entera
    consultar mid
    si horas(pilas, mid) ≤ h:
        hi ← mid
    si no:
        lo ← mid + 1
devolver lo
```

La lista de consultas es lo que distingue una búsqueda binaria de probar `k = 1, 2, 3…`, porque la respuesta sería la misma.

Siempre hay solución: se garantiza `h ≥ longitud(pilas)`, y a la velocidad de la pila mayor cada pila tarda 1 hora. Hay al menos una pila y todas tienen al menos una caja. No ordenes las pilas.

## Ejemplos

| Pilas | `h` | Respuesta | Consultas | Por qué |
|---|---|---|---|---|
| `[3, 6, 7, 11]` | 8 | 4 | 6, 3, 5, 4 | el ejemplo del tema |
| `[3, 6, 7, 11]` | 4 | 11 | 6, 9, 10 | la respuesta es el extremo alto |
| `[30, 11, 23, 4, 20]` | 6 | 23 | 15, 23, 19, 21, 22 | |
| `[5]` | 10 | 1 | 3, 2, 1 | la respuesta es el extremo bajo |
| `[1]` | 1 | 1 | ninguna | `lo` y `hi` ya coinciden |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Las pilas tienen hasta 10¹² cajas, y hay hasta 500 pilas. Pedir horas de una velocidad con una pila grande exige redondear hacia arriba con enteros: no uses `f64`.

Si falla, vuelve a la sección «Buscar el primer punto donde algo se cumple» del tema.
