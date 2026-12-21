struct Banco {
    origen: Vec<i32>,
    destino: Vec<i32>,
}

// La firma declara dos préstamos mutables DISJUNTOS; el checker los acepta.
fn transferir(origen: &mut Vec<i32>, destino: &mut Vec<i32>) {
    if let Some(x) = origen.pop() {
        destino.push(x);
    }
}

fn main() {
    let mut b = Banco { origen: vec![1, 2, 3], destino: vec![] };
    transferir(&mut b.origen, &mut b.destino); // split borrow en el sitio de la llamada
    println!("{:?} {:?}", b.origen, b.destino); // [1, 2] [3]
}
