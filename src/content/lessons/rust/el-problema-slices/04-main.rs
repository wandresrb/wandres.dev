fn main() {
    let mut s = String::from("hola mundo");
    let fin = fin_primera_palabra(&s);
    s.clear();
    println!("la primera palabra termina en {fin}");
}
