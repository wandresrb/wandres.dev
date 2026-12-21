fn main() {
    let mut a = Cuenta::abrir("Ada");
    a.depositar(500);
    let dinero = a.cerrar();
    a.depositar(100);
    println!("Se entregan {dinero}");
}
