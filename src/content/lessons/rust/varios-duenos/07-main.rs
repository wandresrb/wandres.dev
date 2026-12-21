use std::rc::Rc;

enum Expr {
    Num(i64),
    Suma(Rc<Expr>, Rc<Expr>),
}
