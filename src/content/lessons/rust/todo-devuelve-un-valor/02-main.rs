fn main() {
    let total = 45000;
    let mut envio = 5000;
    if total >= 40000 {
        envio = 0;
    }
    println!("envío: {envio}");
}
