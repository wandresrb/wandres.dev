# Un libro con garantías

Un libro contable recibe lotes de asientos. Cada asiento es una cuenta y un monto. `src/auditoria.hpp` trae los tipos y `auditar`, un servicio externo que lanza una excepción si un monto pasa de 1000. Escribe en `src/solution.hpp`:

1. **`leer_monto(texto)`:** devuelve el número, o `Fallo::vacio` si no hay texto, `Fallo::no_numero` si no es un entero completo y `Fallo::negativo` si es menor que 0. `12x` es `no_numero`.
2. **`leer_asiento(linea)`:** lee `cuenta monto`, separados por un espacio. Sin espacio o sin cuenta, `Fallo::vacio`. Si el monto falla, devuelve ese mismo fallo: quien llama debe saber la razón.
3. **`Libro::aplicar(lote)`:** por cada asiento audita, suma al saldo y lo guarda. Debe dar la **garantía fuerte**: si `auditar` lanza en el tercer asiento, el libro queda exactamente como estaba, y la excepción sale hacia quien llamó.
4. **`Libro::ultimo(cuenta)`:** el monto del último asiento de esa cuenta, o nada si no tiene ninguno.

Con el lote `ana 10 beto 5000`, `aplicar` lanza y el saldo de `ana` sigue en 0.

Edita `src/solution.hpp`. No cambies `src/auditoria.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
