enum Expr {
    Num(i64),
    Suma(Box<Expr>, Box<Expr>),
    Mul(Box<Expr>, Box<Expr>),
}

fn evaluar(e: &Expr) -> i64 {
    match e {
        Expr::Num(n) => *n,
        Expr::Suma(a, b) => evaluar(a) + evaluar(b),
        Expr::Mul(a, b) => evaluar(a) * evaluar(b),
    }
}

fn main() {
    let suma = Expr::Suma(Box::new(Expr::Num(2)), Box::new(Expr::Num(3)));
    let e = Expr::Mul(Box::new(suma), Box::new(Expr::Num(4)));
    println!("valor: {}", evaluar(&e));
    println!("Box<Expr>: {} bytes", size_of::<Box<Expr>>());
    println!("Expr: {} bytes", size_of::<Expr>());
}
