fn main() {
    let s = Box::new(Expr::Suma(Box::new(Expr::Num(2)), Box::new(Expr::Num(3))));
    let e = Expr::Mul(s, s);
    println!("valor: {}", evaluar(&e));
}
