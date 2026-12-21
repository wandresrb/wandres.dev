fn main() {
    let x = 5;
    {
        let x = x * 2;
        println!("adentro: {x}");
    }
    println!("afuera: {x}");
}
