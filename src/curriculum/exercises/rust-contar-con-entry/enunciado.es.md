# Cuenta los votos con entry

En una votación, cada voto es el nombre de quien lo recibe. `src/lib.rs` tiene una función, `contar_votos`, que recibe todos los votos y tiene que devolver una tabla con cuántos recibió cada nombre.

Hoy devuelve una tabla vacía. Escríbela así:

- recorre `votos` con un `for`;
- por cada voto, suma uno a su cuenta con `entry` y `or_insert`, como en la clase: una sola búsqueda por voto.

Un nombre que nadie votó no aparece en la tabla. `"Ana"` y `"ana"` son nombres distintos.

Guarda y la app corre los tests de `tests/public.rs`. Por ejemplo, `contar_votos(&["Ana", "Luis", "Ana"])` tiene que dar una tabla con `Ana` en 2 y `Luis` en 1.
