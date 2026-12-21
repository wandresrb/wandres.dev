struct Cuenta {
    titular: String,
    saldo: u64,
}

fn imprimir(cuenta: &Cuenta) {
    println!("{} tiene {}", cuenta.titular, cuenta.saldo);
}

fn main() {
    let a = Cuenta {
        titular: String::from("Ada"),
        saldo: 500,
    };
    let b = Cuenta {
        saldo: 80,
        titular: String::from("Grace"),
    };

    imprimir(&a);
    imprimir(&b);
}
