error[E0308]: mismatched types
  --> src/main.rs:23:26
   |
23 |     let total: usize = usuarios.len() + nombre;
   |                        --------------   ^^^^^^ expected `usize`, found `String`
   |                        |
   |                        expected because this is `usize`
   |
help: consider using the length of the string instead
   |
23 |     let total: usize = usuarios.len() + nombre.len();
   |                                                ++++++
