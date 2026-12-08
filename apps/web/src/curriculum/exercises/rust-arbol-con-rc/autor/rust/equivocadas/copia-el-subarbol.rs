// concepto: rust-box-y-rc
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

fn copiar(e: &Expr) -> Expr {
    match e {
        Expr::Num(n) => Expr::Num(*n),
        Expr::Suma(a, b) => Expr::Suma(Rc::new(copiar(a)), Rc::new(copiar(b))),
        Expr::Mul(a, b) => Expr::Mul(Rc::new(copiar(a)), Rc::new(copiar(b))),
    }
}

pub fn cuadrado(x: &Rc<Expr>) -> Expr {
    Expr::Mul(Rc::new(copiar(x)), Rc::new(copiar(x)))
}
