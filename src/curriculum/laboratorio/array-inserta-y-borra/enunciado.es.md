# Inserta y borra en el medio

Un arreglo guarda sus valores uno junto al otro. Para meter un valor en medio hay que mover los que están a su derecha y abrirle sitio; para quitar uno, mover los de su derecha y cerrar el hueco.

Añade a `Arreglo`:

- `insert(i, x)`: pone `x` en la posición `i` (de 0 a `longitud`) y desplaza los valores siguientes. Devuelve `false`, sin tocar nada, si `i > longitud` o si el arreglo está lleno.
- `remove(i)`: devuelve el valor de la posición `i` y cierra el hueco, o `None` si `i` está fuera de rango.

`Celdas` es la memoria del arreglo: solo se accede a ella con `leer(i)` y `escribir(i, v)`, y la app dibuja cada acceso real. Así ves qué celda lees y cuál sobrescribes, y en qué orden. No uses `Vec` ni `copy_within`.

Las pruebas usan `load capacidad a b …`, `insert`, `remove`, `slice` y `len`.

Edita `src/lib.rs`. No cambies `src/session.rs` ni `src/celdas.rs`.
