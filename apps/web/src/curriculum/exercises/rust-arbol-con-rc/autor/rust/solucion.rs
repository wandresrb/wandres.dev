use std::rc::Rc;

pub enum Expr {
    Num(i64),
    Suma(Rc<Expr>, Rc<Expr>),
    Mul(Rc<Expr>, Rc<Expr>),
}

pub fn evaluar(e: &Expr) -> i64 {
    match e {
        Expr::Num(n) => *n,
        Expr::Suma(a, b) => evaluar(a) + evaluar(b),
        Expr::Mul(a, b) => evaluar(a) * evaluar(b),
    }
}

pub fn cuadrado(x: &Rc<Expr>) -> Expr {
    Expr::Mul(Rc::clone(x), Rc::clone(x))
}
