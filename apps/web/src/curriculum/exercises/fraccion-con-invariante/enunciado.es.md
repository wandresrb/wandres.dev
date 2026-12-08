# Una fracción que no puede ser inválida

Escribe en `src/solution.hpp` la clase `Fraccion`. Su invariante es: el denominador no es cero, es positivo, y la fracción está reducida.

1. **Constructor `Fraccion(n, d)`:** lanza `std::invalid_argument` si `d` es 0. Si `d` es negativo, cambia los dos signos. Divide los dos entre su máximo común divisor, con `std::gcd`.
2. **`num()` y `den()`:** devuelven los campos, por valor.
3. **`operator+`:** devuelve la suma como una `Fraccion` que cumple el invariante.
4. **`operator==`:** puede ser `= default`, porque el invariante lo hace correcto.
5. **`operator<=>`:** ordena por el valor de la fracción. Aquí `= default` no sirve: comparar campo a campo dice que 1/2 va antes que 1/3. Multiplica en cruz.

Los tests usan `std::sort` y `std::set` sobre tu clase, así que el orden debe ser coherente.

Los valores de los tests son pequeños: no hace falta cuidar el desbordamiento. Los casos que se comprueban están en `tests/public.cpp`: léelo.
