// Borrar una cookie es fijarle una caducidad en el pasado
document.cookie = "tema=; Max-Age=0; Path=/";

// La lectura no devuelve atributos: Path, Domain y SameSite son invisibles
document.cookie; // "sesion=abc; tema=oscuro" y nada mas
