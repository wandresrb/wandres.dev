# Que el error suba en vez de esconderse

Un registro de gastos guarda una línea por día, con los montos del día separados por comas:

```text
1200,350
800
90,90,4000
```

`src/lib.rs` tiene dos funciones que se llaman entre sí:

- `sumar(linea)` suma los montos de una línea;
- `sumar_lineas(texto)` llama a `sumar` con cada línea y suma los resultados.

Las dos ya devuelven un `Result`, pero esconden los errores con `unwrap_or(0)`: un monto mal escrito cuenta como 0, y la suma sale mal sin que nadie se entere. Con `"3,x,5"`, `sumar` devuelve `Ok(8)`.

Cambia las dos funciones para que el error suba con `?`:

- si una parte de la línea no es un número, `sumar` devuelve ese error de `parse`;
- si una línea falla, `sumar_lineas` devuelve el error de esa línea, sin seguir con las demás. Si hay varios, el que sube es el primero.

Una parte vacía, como la del medio de `"3,,5"`, tampoco es un número. Guarda: la app corre los tests de `tests/public.rs`.

| Llamada | Resultado |
|---|---|
| `sumar("3,4,5")` | `Ok(12)` |
| `sumar("3,x,5")` | `Err(…)`, el error de `"x".parse()` |
| `sumar_lineas("1,2\n3\n4,5,6")` | `Ok(21)` |
| `sumar_lineas("1,2\n3,y\n4")` | `Err(…)`, el error de `"y".parse()` |
