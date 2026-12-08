# Un contador con varios dueños

`Contador` guarda su cuenta en un `Rc<RefCell<u32>>`. Varios contadores pueden compartir la misma cuenta: lo que suma uno lo ven todos. Fíjate en que todos los métodos reciben `&self`, no `&mut self`.

Escribe en `src/lib.rs`:

- **`compartir(&self) -> Contador`**: otro contador con la misma cuenta, no con una copia.
- **`sumar(&self, n: u32)`**: suma `n` a la cuenta.
- **`valor(&self) -> u32`**: el valor de la cuenta.
- **`sumar_de(&self, otro: &Contador)`**: suma a esta cuenta el valor de `otro`.

## Ejemplos

| Pasos | Resultado |
|---|---|
| `a.sumar(2); a.sumar(3)` | `a.valor()` es 5 |
| `b = a.compartir(); b.sumar(3); a.sumar(1)` | los dos valen 4 |
| `a` vale 3; `a.sumar_de(&a)` | `a.valor()` es 6 |

## El caso que suele fallar

`sumar_de` recibe a veces un contador que comparte la cuenta con `self`, o el mismo `self`. Si pides el préstamo de lectura y el de escritura en la misma instrucción, los dos están vivos a la vez y `RefCell` entra en pánico. Es el choque que viste en el paso «Cuando dos préstamos chocan» de la clase.

## Cómo se comprueba

Al guardar, la app corre `tests/public.rs`. Un test que entra en pánico cuenta como fallado.
