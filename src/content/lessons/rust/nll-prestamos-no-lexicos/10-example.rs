// Antes de NLL había que escribir esto para "cerrar" el préstamo a mano:
fn main() {
    let mut v = vec![1, 2, 3];
    {
        let primero = &v[0];
        println!("{primero}");
    } // llave artificial cuyo ÚNICO fin era matar el préstamo antes de tiempo
    v.push(4); // hoy el bloque sobra: el préstamo ya muere en su último uso
}
