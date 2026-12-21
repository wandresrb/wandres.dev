fn hacer_callback<'a>(datos: &'a [i32]) -> Box<dyn Fn() -> usize + 'a> {
    Box::new(move || datos.len())   // captura &'a [i32]; el + 'a lo autoriza
}
