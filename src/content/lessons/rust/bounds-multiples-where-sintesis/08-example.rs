use std::fmt::Display;

fn imprime_todo<I>(iter: I)
where
    I: IntoIterator,
    I::Item: Display,
{
    for x in iter {
        println!("- {x}");
    }
}

imprime_todo(vec![1, 2, 3]);
imprime_todo(["a", "b", "c"]);
