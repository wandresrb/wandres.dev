macro_rules! doble {
    ($x:expr) => {
        $x + $x
    };
}

fn leer() -> i32 {
    println!("leyendo...");
    5
}

fn main() {
    let total = doble!(leer());
    println!("total: {total}");
}
