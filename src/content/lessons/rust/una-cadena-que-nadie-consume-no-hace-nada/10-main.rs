let largas: Vec<String> = palabras
    .iter()
    .filter(|p| {
        println!("filter mira {p}");
        p.len() > 3
    })
    .map(|p| {
        println!("map recibe {p}");
        p.to_uppercase()
    })
    .collect();
println!("{largas:?}");
