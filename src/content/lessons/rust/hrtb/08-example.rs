// El tipo de esta funcion es for<'a> fn(&'a i32) -> &'a i32, higher-ranked de nacimiento.
fn id(x: &i32) -> &i32 { x }
let _p: for<'a> fn(&'a i32) -> &'a i32 = id;
