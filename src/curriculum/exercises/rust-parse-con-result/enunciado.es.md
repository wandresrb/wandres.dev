# Devuelve el error en vez de detenerte

Un formulario pide la edad en años, y la app que lo procesa la necesita en meses. La gente escribe de todo en ese campo: `30`, `treinta`, nada, `-4`.

`src/lib.rs` tiene la función `meses`, que recibe el texto del campo y devuelve la edad en meses. La primera línea, `use std::num::ParseIntError;`, trae el nombre del tipo de error para poder escribirlo en la firma. Esa firma ya promete un `Result<u32, ParseIntError>`, pero por dentro usa `unwrap()`: con `30` devuelve `Ok(360)`, y con `treinta` detiene el programa con un panic.

Cambia el cuerpo de `meses` para que cumpla lo que promete su firma:

- si el texto es un número, `Ok` con los meses;
- si no, `Err` con el mismo error que devolvió `parse`, para que quien llame sepa por qué falló.

No cambies la firma. Guarda: la app corre los tests de `tests/public.rs`. Mientras quede el `unwrap()`, los tests con texto que no es un número fallan con el mismo panic de la clase.

| Llamada | Resultado |
|---|---|
| `meses("30")` | `Ok(360)` |
| `meses("0")` | `Ok(0)` |
| `meses("treinta")` | `Err(…)`, el error de `"treinta".parse()` |
| `meses("")` | `Err(…)`, el error de `"".parse()` |
