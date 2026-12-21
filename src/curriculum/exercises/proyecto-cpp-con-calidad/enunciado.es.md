# Un proyecto de C++ con su control de calidad

`texto-util` es una biblioteca pequeña con su programa y sus pruebas. Hoy se compila como salga. Edita solo `meson.build` para dejarlo como un proyecto serio:

1. **C++23, con C++20 de respaldo** si el compilador no conoce C++23. Debe ser una sola opción del proyecto.
2. **Avisos al máximo nivel estándar**, sin llegar a `everything`, **y que un aviso detenga el build.**
3. **ASan y UBSan en todo el proyecto**, con la opción de Meson.
4. **`lib/heredado.cpp` en C++20.** Usa `std::aligned_storage_t`, que C++23 desaconseja, así que con avisos como errores no compila en C++23. Solo este archivo se queda en C++20: es la biblioteca estática `heredado`.
5. **`lib/texto.cpp` en la biblioteca estática `texto`**, y una dependencia interna que dé los dos enlaces y la carpeta `include/`.
6. **Dos ejecutables** con esa dependencia: `session`, de `session.cpp`, y `unidades`, de `pruebas/unidades.cpp`.
7. **La prueba `unidades`** registrada con Meson.

El programa responde a una operación por línea:

| Operación | Respuesta |
|---|---|
| `parte a,b,c` | cuántos trozos salen, partiendo por comas |
| `estandar` | el estándar de C++ con que se compiló `session`: `23` o `20` |
| `estandar-heredado` | el de `lib/heredado.cpp` |
| `asan` | `si` si `session` se compiló con ASan |
| `opcion warning_level` | el valor de una opción, leído de `build/meson-info/` |
| `pruebas` | cuántas pruebas llamadas `unidades` declara el proyecto |

No hace falta tocar ningún archivo de C++.
