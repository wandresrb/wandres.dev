let palabras = ["sol", "cielo", "mar", "montaña"];
let mut miradas = 0;
let largas: Vec<&&str> = palabras
    .iter()
    .filter(|p| {
        miradas += 1;
        p.len() > 3
    })
    .collect();
println!("{largas:?} {miradas}");
