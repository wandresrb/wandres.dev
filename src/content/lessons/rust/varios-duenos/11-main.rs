fn cuadrado(x: Rc<Expr>) -> Expr {
    Expr::Mul(Rc::clone(&x), x)
}

fn main() {
    let e = {
        let dos = Rc::new(Expr::Num(2));
        let tres = Rc::new(Expr::Num(3));
        let s = Rc::new(Expr::Suma(dos, Rc::clone(&tres)));
        cuadrado(s)
    };
    println!("valor: {}", evaluar(&e));
}
