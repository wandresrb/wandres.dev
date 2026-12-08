# Una figura que se usa como un valor

`src/figuras.hpp` trae `Cuadrado` y `Rectangulo`. No heredan de nada y no los puedes cambiar. Cada uno tiene `area()`, `nombre()` y `escala(k)`.

Escribe en `src/solution.hpp` la clase `Figura`, con la técnica de borrado de tipos del tema:

- se construye desde cualquier tipo con esos tres métodos, y no menciona `Cuadrado` ni `Rectangulo`;
- `area()`, `nombre()` y `escala(k)` llegan al objeto guardado;
- **copiar crea otro objeto:** escalar la copia no cambia el original;
- **asignar reemplaza** lo que había por una copia de lo otro, también si los tipos son distintos;
- al destruirse, destruye lo que guarda: `vivos` debe volver a cero.

`Figura` se guarda en un `std::vector<Figura>`. El código inicial tiene el esqueleto y comparte el objeto en vez de copiarlo: eso es parte de lo que debes arreglar.

No cambies `src/figuras.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
