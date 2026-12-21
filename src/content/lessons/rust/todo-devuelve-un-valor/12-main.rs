fn envio(total: u32) -> u32 {
    if total >= 40000 { 0 } else { 5000 }
}

fn main() {
    println!("{}", envio(45000));
    println!("{}", envio(12000));
}
