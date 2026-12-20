# Inserción con su costo exacto

Un servicio recibe eventos casi ordenados por hora y los ordena antes de guardarlos. Alguien propone cambiar de algoritmo porque «la inserción es n²». Antes de decidirlo, vas a escribir la inserción y medir exactamente cuánto trabaja con cada entrada.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`. No uses `sort`.

El algoritmo es el del tema, con **desplazamientos**, no con intercambios:

```text
para i desde 1 hasta longitud(a) − 1:
    clave ← a[i]
    j ← i − 1
    mientras j ≥ 0 y a[j] > clave:
        a[j + 1] ← a[j]
        j ← j − 1
    a[j + 1] ← clave
```

**`tras_vueltas(a: &[i64], k: usize) -> Vec<i64>`** devuelve el array tras completar las vueltas `i = 1` hasta `i = k`. Con `k = 0` es la entrada. Con `k` igual o mayor que `longitud(a) − 1` está ordenado.

**`costo(a: &[i64]) -> (u64, u64, u64)`** devuelve, para la ordenación completa:

- desplazamientos: las veces que se ejecuta `a[j + 1] ← a[j]`;
- comparaciones: las veces que se evalúa `a[j] > clave`; si `j` es −1 no se evalúa;
- escrituras: los desplazamientos, más 1 por cada vuelta en la que la clave cambió de posición.

**`inversiones(a: &[i64]) -> u64`** cuenta los pares `i < j` con `a[i] > a[j]`. Los valores iguales no forman inversión. Puedes hacerlo con dos bucles.

## Ejemplos

| Entrada | Desplazamientos | Comparaciones | Escrituras | Inversiones |
|---|---|---|---|---|
| `[5, 2, 4, 6, 1, 3]` | 9 | 12 | 13 | 9 |
| `[1, 2, 4, 3, 5, 7, 6, 8]` | 2 | 9 | 4 | 2 |
| `[8, 7, 6, 5]` | 6 | 6 | 9 | 6 |
| `[1, 2, 3, 4]` | 0 | 3 | 0 | 0 |
| `[7]` | 0 | 0 | 0 | 0 |
| `[2, 2, 2]` | 0 | 2 | 0 | 0 |

`tras_vueltas(&[5, 2, 4, 6, 1, 3], 2)` devuelve `[2, 4, 5, 6, 1, 3]`: las posiciones 3 en adelante no se tocaron.

Con valores iguales la comparación es `>` estricto: un igual no se desplaza.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Los arrays tienen entre 1 y 500 valores.

Si falla, vuelve a la sección «El costo lo deciden las inversiones» del tema.
