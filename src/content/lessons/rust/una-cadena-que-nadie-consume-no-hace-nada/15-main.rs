let largas: Vec<&String> = palabras
    .iter()
    .filter(|p| p.len() > 3)
    .collect();
let gritos: Vec<String> = largas
    .iter()
    .map(|p| p.to_uppercase())
    .collect();
