# Escribe HyperLogLog

Un panel quiere mostrar cuántos usuarios distintos hubo hoy, sin guardar ni un identificador. Vas a escribir HyperLogLog con 16 registros: poca memoria, y un error grande que sirve para ver la mecánica. En producción serían miles de registros y la misma lógica.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

La función `hash(x: u64) -> u64` ya está escrita y da 64 bits. No la cambies.

**`Hll::ver(&mut self, x: u64)`** procesa un valor:

1. calcula `h = hash(x)`;
2. el **registro** `j` son los 4 bits más altos de `h`, un número de 0 a 15;
3. el **resto** son los 60 bits siguientes;
4. el **rango** `r` es la posición del primer 1 en el resto, leyendo desde el bit más alto y contando desde 1. Si los 60 bits son cero, `r = 61`;
5. `registros[j] ← máximo(registros[j], r)`.

**`Hll::estimar(&self) -> u64`** calcula, con `m = 16` y `α = 0,673`:

```text
α × m² / (2^−M[0] + 2^−M[1] + … + 2^−M[15])
```

y redondea al entero más cercano con `f64::round`. Un registro en cero aporta `2⁰ = 1` a la suma.

**`Hll::registros(&self) -> [u8; 16]`** devuelve los registros.

No uses ninguna colección que guarde los valores: un `HashSet` daría la cuenta exacta y no es lo que se pide. Las pruebas comparan con la fórmula, así que un resultado exacto no pasa.

## Ejemplos

| Operación | Respuesta | Por qué |
|---|---|---|
| `estimar`, sin valores | `11` | `0,673 × 256 / 16 = 10,77`: es el sesgo con pocos valores |
| `ver 1`, `registros` | `ok`, `0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0` | el registro 3 recibe rango 1 |
| `ver 1` otra vez, `registros` | `ok`, y los mismos registros | el duplicado no cambia nada |
| `estimar` | `11` | con tan pocos valores la fórmula apenas se mueve |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Valores distintos con HyperLogLog» del tema.
