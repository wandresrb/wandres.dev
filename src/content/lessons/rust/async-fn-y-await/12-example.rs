let nombre = String::from("Ada");

// Sin move: el bloque toma prestado nombre; solo vale mientras el prestamo dure.
let saludo = async { format!("hola {nombre}") };

// Con move: el bloque se lleva nombre; puede vivir por su cuenta, apto para spawn.
let saludo = async move { format!("hola {nombre}") };
