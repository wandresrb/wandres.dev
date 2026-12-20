# Política de caché contra el óptimo

Antes de cambiar la política de caché de un servicio hay que saber qué tan lejos está del límite teórico. Vas a escribir un simulador: dada una secuencia de páginas, cuenta los fallos de LRU y los del óptimo que conoce el futuro. Y como la misma idea aparece al apagar un disco o dormir un hilo, también escribirás la regla de alquilar o comprar.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`fallos_lru(k: usize, paginas: &[u32]) -> usize`** simula una caché de `k` páginas (`k ≥ 1`), que empieza vacía, y cuenta los fallos. En un fallo con la caché llena se desaloja la página que lleva más tiempo sin usarse. Un acierto cuenta como uso.

**`fallos_optimo(k: usize, paginas: &[u32]) -> usize`** hace lo mismo con el algoritmo de Bélády: en un fallo con la caché llena se desaloja la página cuyo próximo uso está más lejos. Una página que no se vuelve a pedir tiene su próximo uso infinitamente lejos.

**`alquilar(precio: u64, dias: u64) -> (u64, u64)`** alquilar cuesta 1 por día y comprar cuesta `precio`, con `precio ≥ 1`. La regla alquila `precio − 1` días y compra el día `precio`, si llega. Devuelve lo que paga la regla si se esquía exactamente `dias` días, y lo que paga el óptimo, `min(dias, precio)`.

## Ejemplos

| Operación | Respuesta | Por qué |
|---|---|---|
| `lru 3 1 2 3 1 4 2 5 1 2` | `7` | es la secuencia del tema, con A = 1, B = 2, … |
| `optimo 3 1 2 3 1 4 2 5 1 2` | `5` | desaloja la de próximo uso más lejano |
| `lru 1 7 7 7` | `1` | con una página también se acierta |
| `alquilar 10 9` | `9 9` | nunca llegó a comprar |
| `alquilar 10 10` | `19 10` | el peor día: alquiló nueve y compró |
| `alquilar 10 30` | `19 10` | ya no paga más |

## Casos borde

- La secuencia puede estar vacía: cero fallos.
- Si `k` es mayor que las páginas distintas, solo fallan las primeras apariciones.
- `alquilar 1 d` compra el primer día: paga 1 con `d ≥ 1`, y 0 con `d = 0`.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

El costo no se mide: basta con simular. Una lista o un array para la caché son suficientes.

Si falla, vuelve a la sección «Qué borrar de una caché» del tema.
