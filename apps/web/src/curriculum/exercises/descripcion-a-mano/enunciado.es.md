# Lo que generará la reflexión, a mano

La reflexión de C++26 no compila aquí. Vas a escribir en C++23 lo que el compilador sacará solo: una tabla con los campos de cada tipo y funciones que trabajan sobre esa tabla. Fíjate, mientras la escribes, en qué errores dejarían de ser posibles con reflexión.

`src/modelos.hpp` declara `Punto`, `Persona` y `Color`. En `src/solution.hpp`:

1. **`Describe<Persona>`:** completa la tabla con los tres campos, en orden de declaración. `Describe<Punto>` ya está de ejemplo.
2. **`a_texto(t)`:** recorre `Describe<T>::miembros` con `std::apply` y un plegado, y devuelve `nombre=valor` separados por un espacio. Para `Punto{3, 4}`, `x=3 y=4`.
3. **`pon(t, campo, valor)`:** busca el campo con ese nombre. Si es `int`, convierte `valor` con `std::stoi`; si no, lo asigna como texto. Devuelve `true` si lo encontró. Usa `if constexpr` con el tipo del campo: aunque `pon` sea una sola función, cada campo necesita su propia rama.
4. **`nombre_de(c)`:** devuelve el nombre del enumerador, o `<sin nombre>` si el valor no corresponde a ninguno.

No cambies `src/modelos.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
