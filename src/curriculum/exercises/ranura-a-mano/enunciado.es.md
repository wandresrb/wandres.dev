# Una ranura a mano

`Ranura` guarda como mucho un `Vivo`, sin usar `new` ni `std::optional`: tiene sus propios bytes y construye el objeto ahí dentro. Es lo que hace `std::optional` por dentro. `src/vivos.hpp` trae `Vivo`, que anota en una bitácora cada vida: `+5` al construirse con el valor 5, `-5` al destruirse y `=5` si le asignan.

Escribe en `src/solution.hpp`:

1. **`Ranura::poner(v)`:** si ya hay un objeto, lo destruye. Después construye un `Vivo(v)` sobre `memoria_` con `std::construct_at`, y guarda el puntero en `objeto_`.
2. **`Ranura::quitar()`:** si hay un objeto, lo destruye con `std::destroy_at` y deja `objeto_` nulo.
3. **`~Ranura()`:** no deja nada vivo.
4. **`lecturas(n, valor)`:** devuelve un `std::vector<int>` con `n` copias de `valor`.
5. **`Config`** y **`config_para(puerto)`:** `Config` tiene `puerto`, `reintentos` y `tls`, con 8080, 3 y `false` por defecto. `config_para` devuelve uno con ese puerto y lo demás por defecto.

Tras `poner(1)`, `poner(2)` y `quitar()`, la bitácora debe quedar `+1 -1 +2 -2` y no debe quedar ningún `Vivo` vivo. Nunca debe aparecer un `=`: un objeto no se asigna sobre memoria donde no hay nadie.

No cambies `src/vivos.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
