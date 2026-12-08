# Tabla en compilación

Escribe en `src/solution.hpp`:

1. **`crear_tabla()`:** devuelve los 256 valores de la tabla de CRC-32, con el polinomio `0xEDB88320`. Para cada `i`, parte de `c = i` y repite 8 veces: si el bit bajo de `c` es 1, `c = 0xEDB88320 ^ (c >> 1)`; si no, `c = c >> 1`.
2. **`TABLA`:** el resultado, calculado **al compilar**.
3. **`crc32(texto)`:** ya está escrita, pero debe poder correr al compilar. `crc32("123456789")` da `cbf43926`.
4. **`suma(xs...)`:** suma los argumentos. Sin argumentos, 0.
5. **`resta(xs...)`:** resta agrupando por la izquierda: `resta(10, 3, 2)` da 5. Sin argumentos, 0.
6. **`une(sep, xs...)`:** convierte los enteros a texto y los une con `sep`, sin separador al final: con `"-"`, `1-2-3`. Sin argumentos, texto vacío.
7. **`todos_positivos(xs...)`:** verdadero si todos son mayores que 0. Sin argumentos, verdadero.

Los tests comprueban de verdad si `crc32` y `crear_tabla` se pueden calcular al compilar.

Los casos que se comprueban están en `tests/public.cpp`: léelo.
