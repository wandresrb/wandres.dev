fn main() {
    let mut ahorro = 0;
    let mut meses = 0;
    while ahorro < 100000 {
        ahorro += 30000;
        meses += 1;
    }
    println!("{meses} meses, {ahorro} ahorrados");
}
