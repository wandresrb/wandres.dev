let c = Conexion::nueva("ejemplo.com".into()); // Conexion<Cerrada>
let c = c.abrir();                             // Conexion<Abierta>
c.enviar(b"hola");                             // OK
let c = c.cerrar();                            // Conexion<Cerrada>
// c.enviar(b"otra vez");   // ERROR: enviar no existe para Conexion<Cerrada>
