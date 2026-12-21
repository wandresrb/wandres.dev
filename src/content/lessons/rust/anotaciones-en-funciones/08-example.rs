// El compilador verifica el CUERPO contra la promesa de la firma:
fn intruso<'a>(x: &'a str) -> &'a str {
    let local = String::from("nace y muere aquí");
    // &local   // ERROR E0515: la firma promete 'a, pero `local` no vive 'a
    x           // única salida honesta: la entrada, que sí vive 'a
}
