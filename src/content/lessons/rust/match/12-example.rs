let edad = 25;
match edad {
    n @ 0..=17 => println!("menor, {n} años"),
    n @ 18..=64 => println!("adulto, {n} años"),
    n => println!("mayor, {n} años"),
}
