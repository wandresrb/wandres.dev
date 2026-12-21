let n = 7;
match n {
    x @ 1..=9 => println!("dígito {x}"),        // liga x Y comprueba el rango
    x @ 10..=99 => println!("dos cifras: {x}"),
    x => println!("grande: {x}"),
}
