fn main() {
    let home = Rc::new(Carpeta {
        nombre: String::from("home"),
        padre: Weak::new(),
        hijas: RefCell::new(Vec::new()),
    });
    let notas = Rc::new(Carpeta {
        nombre: String::from("notas"),
        padre: Rc::downgrade(&home),
        hijas: RefCell::new(Vec::new()),
    });
    home.hijas.borrow_mut().push(Rc::clone(&notas));
    drop(home);
    println!("{}", ruta(&notas));
}
