# Aritmética sin sorpresas

`src/solution.hpp` trae cinco funciones que pasan con números pequeños. Cada una tiene comportamiento indefinido en algún caso. Corrígelas:

1. **`suma_segura(a, b)`:** `a + b`, o vacío si el resultado no cabe en un `int`. Comprobar después de sumar ya es tarde.
2. **`media(a, b)`:** la media, redondeada hacia `a`. `media(1, 2)` da 1 y `media(2, 1)` da 2. Debe funcionar con `INT_MAX` e `INT_MIN`.
3. **`valor_absoluto(a)`:** devuelve un `unsigned`, porque el valor absoluto de `INT_MIN` no cabe en un `int`.
4. **`desplaza(v, n)`:** `v` desplazado `n` bits a la izquierda. Si `n` es 32 o más, da 0.
5. **`leer_u32(datos, d)`:** los cuatro bytes que empiezan en `datos + d`, como un `uint32_t`. `d` puede dejar el puntero desalineado.

La prueba corre con UBSan y termina en el primer fallo, igual que en tu Mac si compilas con `-fsanitize=undefined`. Que un caso dé el número correcto en tu máquina no basta: si UBSan se dispara, el programa se detiene.

Los casos que se comprueban están en `tests/public.cpp`: léelo.
