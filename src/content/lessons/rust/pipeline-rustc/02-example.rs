// Lo que escribes
for x in coleccion {
    consumir(x);
}

// A lo que desciende en el HIR (conceptual)
{
    match IntoIterator::into_iter(coleccion) {
        mut iter => loop {
            match iter.next() {
                Some(x) => { consumir(x); }
                None => break,
            }
        },
    }
}
