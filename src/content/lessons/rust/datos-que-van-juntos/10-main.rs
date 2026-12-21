#[derive(Debug)]
struct Cuenta {
    titular: String,
    saldo: u64,
}

fn main() {
    let a = Cuenta {
        titular: String::from("Ada"),
        saldo: 500,
    };
    println!("{a:?}");
}
