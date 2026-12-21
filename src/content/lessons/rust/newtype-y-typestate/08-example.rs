let p = Puerta::new();     // Puerta<Cerrada>
let p = p.abrir();         // Puerta<Abierta>
p.cruzar();                // OK
let p = p.cerrar();        // Puerta<Cerrada>
// p.cruzar();             // ERROR: no existe cruzar para Puerta<Cerrada>
// p.cerrar();             // ERROR: no existe cerrar para Puerta<Cerrada>
