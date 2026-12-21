fn describir(datos: &mut Vec<i32>) {
    if let Some(&primero) = datos.first() {  // préstamo compartido, efímero
        println!("empieza por {primero}");   // último uso del préstamo
    }
    datos.push(0);   // OK: el préstamo del `first` ya murió al salir del `if`
}
