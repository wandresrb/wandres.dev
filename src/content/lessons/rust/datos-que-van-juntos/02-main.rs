fn imprimir(titular: &str, saldo: u64) {
    println!("{titular} tiene {saldo}");
}

fn main() {
    let titular_a = String::from("Ada");
    let saldo_a: u64 = 500;
    let titular_b = String::from("Grace");
    let saldo_b: u64 = 80;

    imprimir(&titular_a, saldo_b);
    imprimir(&titular_b, saldo_a);
}
