let saludo = String::from("hola");
let mut vistas = Vec::new();
let nombres = vec![String::from("Ada")];

let a = |p: &str| p.starts_with(&saludo);
let mut b = |p: &str| vistas.push(p.to_string());
let c = || nombres;
