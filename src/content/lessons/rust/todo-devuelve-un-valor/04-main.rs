fn main() {
    let total = 45000;
    let envio = if total >= 40000 { 0 } else { 5000 };
    println!("envío: {envio}");
}
