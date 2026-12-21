use std::fmt::Debug;

fn imprime_todo<T>(mut it: T)
where
    T: Presta,
    for<'a> T::Item<'a>: Debug,   // para todo 'a, el elemento en 'a es Debug
{
    while let Some(x) = it.next() {
        println!("{x:?}");
    }
}
