fn imprimir_todo<I>(iter: I)
where
    I: IntoIterator,
    I::Item: Display,      // restringe el tipo ASOCIADO, imposible en linea
{
    for x in iter {
        println!("- {x}");
    }
}
