fn main() {
    let mut b = Box::new(vec![1, 2, 3]);
    b.push(4);         // metodo &mut self de Vec, alcanzado por DerefMut
    b[0] = 10;         // asignacion a traves del Box (Index + DerefMut)
    *b = vec![9];      // reasigna el Vec entero, via deref_mut
    println!("{b:?}"); // [9]
}
