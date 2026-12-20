use std::rc::Rc;

pub enum Expr {
    Num(i64),
    Suma(Rc<Expr>, Rc<Expr>),
    Mul(Rc<Expr>, Rc<Expr>),
}

pub fn evaluar(e: &Expr) -> i64 {
    let _ = e;
    todo!()
}

pub fn cuadrado(x: &Rc<Expr>) -> Expr {
    let _ = x;
    todo!()
}
