impl Drop for Expr {
    fn drop(&mut self) {
        match self {
            Expr::Num(n) => println!("libero Num({n})"),
            Expr::Suma(..) => println!("libero Suma"),
            Expr::Mul(..) => println!("libero Mul"),
        }
    }
}
