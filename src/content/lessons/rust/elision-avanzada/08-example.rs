// EDICION 2024: el RPIT captura por defecto TODOS los parametros en scope, tipos y lifetimes.
fn palabras<'a>(texto: &'a str) -> impl Iterator<Item = &'a str> {
    texto.split(' ')            // captura 'a automaticamente; ya no hace falta el viejo + '_
}
