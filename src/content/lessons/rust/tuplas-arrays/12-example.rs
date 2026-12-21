let a = [10, 20, 30];
match a.get(5) {
    Some(v) => println!("{v}"),
    None => println!("fuera de rango, pero sin panic"),
}
