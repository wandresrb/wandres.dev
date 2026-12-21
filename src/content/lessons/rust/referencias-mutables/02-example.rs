fn agranda(s: &mut String) {
    s.push_str(" ampliado");  // muta en el sitio a través del préstamo
}

fn main() {
    let mut texto = String::from("informe");
    agranda(&mut texto);      // préstamo mutable temporal
    println!("{texto}");      // "informe ampliado": seguimos siendo dueños
}
