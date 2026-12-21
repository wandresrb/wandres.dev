use std::cell::RefCell;
use std::rc::Rc;

enum Expr {
    Num(i64),
    Var(Rc<RefCell<i64>>),
    Suma(Rc<Expr>, Rc<Expr>),
    Mul(Rc<Expr>, Rc<Expr>),
}

fn evaluar(e: &Expr) -> i64 {
    match e {
        Expr::Num(n) => *n,
        Expr::Var(v) => *v.borrow(),
        Expr::Suma(a, b) => evaluar(a) + evaluar(b),
        Expr::Mul(a, b) => evaluar(a) * evaluar(b),
    }
}

fn main() {
    let x = Rc::new(RefCell::new(3));
    let vx = Rc::new(Expr::Var(Rc::clone(&x)));
    let cuadrado = Rc::new(Expr::Mul(Rc::clone(&vx), vx));
    let e = Expr::Suma(cuadrado, Rc::new(Expr::Num(1)));
    println!("con x = 3: {}", evaluar(&e));
    *x.borrow_mut() = 4;
    println!("con x = 4: {}", evaluar(&e));
}
