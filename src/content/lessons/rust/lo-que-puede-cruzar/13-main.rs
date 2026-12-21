use std::rc::Rc;
use std::thread;

struct Pedido {
    id: u32,
    cliente: Rc<String>,
}

fn describir(p: Pedido) -> String {
    format!("pedido {} para {}", p.id, p.cliente)
}

fn main() {
    let cliente = Rc::new(String::from("Ada"));
    let p = Pedido { id: 7, cliente: Rc::clone(&cliente) };
    let h = thread::spawn(move || describir(p));
    println!("{}", h.join().unwrap());
}
