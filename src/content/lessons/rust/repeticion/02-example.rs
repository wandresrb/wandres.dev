macro_rules! imprime_todos {
    ( $( $x:expr ),* ) => {
        $(
            println!("{}", $x);
        )*
    };
}

imprime_todos!(1, "dos", 3.0); // genera tres println!, uno por argumento
