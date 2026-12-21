fun saludar(nombre: String, saludo: String = "Hola", signo: Char = '!') { }

// Equivalente conceptual de lo que se genera:
// static void saludar(String nombre, String saludo, char signo) { ...cuerpo... }
// static void saludar$default(String nombre, String saludo, char signo,
//                             int mask, Object marker) {
//     if ((mask & 2) != 0) saludo = "Hola";
//     if ((mask & 4) != 0) signo  = '!';
//     saludar(nombre, saludo, signo);
// }
