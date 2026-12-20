# Un árbol que comparte un subárbol

`src/lib.rs` define el árbol de expresiones de la clase: un número, una suma o una multiplicación, con los hijos detrás de `Rc`. Faltan dos funciones.

**`evaluar(e: &Expr) -> i64`** calcula el valor de la expresión. Un `&Rc<Expr>` se puede pasar donde se pide un `&Expr`: Rust da el salto solo.

**`cuadrado(x: &Rc<Expr>) -> Expr`** devuelve la multiplicación de `x` por sí mismo. Los dos hijos tienen que ser el mismo subárbol, no dos copias. Al terminar, `x` tiene tres dueños: quien llamó y los dos hijos de la multiplicación.

## Ejemplos

| Expresión | `evaluar` |
|---|---|
| `Num(7)` | 7 |
| `Mul(Suma(2, 3), 4)` | 20 |
| `cuadrado(Suma(2, 3))` | 25 |

## Cómo se comprueba

Al guardar, la app corre `tests/public.rs`. Además de los valores, los tests miran con `Rc::ptr_eq` si los dos hijos apuntan al mismo nodo que `x`, y con `Rc::strong_count` cuántos dueños tiene.

Si falla un test que cuenta dueños, vuelve al paso «Contar quién usa el valor» de la clase.
