let largas: Vec<String> = palabras
    .iter()
    .filter(|p| p.len() > 3)
    .map(|p| p.to_uppercase())
    .collect();
