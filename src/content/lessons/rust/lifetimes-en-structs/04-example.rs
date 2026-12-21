// Dos préstamos independientes: dos lifetimes distintos.
struct Entrada<'clave, 'valor> {
    clave: &'clave str,
    valor: &'valor str,
}
// con un solo 'a ambos campos quedarían atados a la MISMA región;
// con dos, cada campo puede provenir de un dato de vida distinta
