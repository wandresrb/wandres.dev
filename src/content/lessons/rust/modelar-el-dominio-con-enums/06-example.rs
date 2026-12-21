enum Expr {
    Num(f64),
    Suma(Box<Expr>, Box<Expr>),
    Prod(Box<Expr>, Box<Expr>),
    Neg(Box<Expr>),
}

fn eval(e: &Expr) -> f64 {
    match e {
        Expr::Num(n) => *n,
        Expr::Suma(a, b) => eval(a) + eval(b),
        Expr::Prod(a, b) => eval(a) * eval(b),
        Expr::Neg(x) => -eval(x),
    }
}

fn main() {
    // representa  -(2 + 3) * 4
    let e = Expr::Prod(
        Box::new(Expr::Neg(Box::new(Expr::Suma(
            Box::new(Expr::Num(2.0)),
            Box::new(Expr::Num(3.0)),
        )))),
        Box::new(Expr::Num(4.0)),
    );
    assert_eq!(eval(&e), -20.0);
}
