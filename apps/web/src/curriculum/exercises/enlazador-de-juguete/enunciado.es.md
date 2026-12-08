# Un enlazador de juguete

Escribe en `src/solution.hpp` las reglas con las que un enlazador resuelve símbolos.

`define(u, s, clase)` registra que la unidad `u` define el símbolo `s`. La clase es `fuerte`, `debil` o `interno`. `usa(u, s)` registra que la unidad `u` necesita `s`.

`enlaza(orden)` enlaza solo las unidades de `orden`, en ese orden, y responde con un texto:

1. Si un símbolo tiene dos definiciones fuertes entre esas unidades: `error duplicado s`. Con varios, el primero en orden alfabético.
2. Cada uso se resuelve así: si la propia unidad lo define como `interno`, es ella. Si no, gana la definición fuerte. Si no hay, gana la primera definición débil en el orden de enlace. Una definición `interno` de otra unidad no se ve.
3. Si un uso no se resuelve: `error indefinido s`. Con varios, el primero al recorrer los usos ordenados por unidad y símbolo.
4. Si todo va bien, una entrada `u:s=destino` por uso, separadas por un espacio y ordenadas por unidad y símbolo. Sin usos: `-`.

Con dos débiles en `a` y `b`, `enlaza b a` resuelve todo a `b`, y `enlaza a b` a `a`: es lo que hizo cambiar el programa del tema.

Los casos que se comprueban están en `tests/public.cpp`: léelo.
