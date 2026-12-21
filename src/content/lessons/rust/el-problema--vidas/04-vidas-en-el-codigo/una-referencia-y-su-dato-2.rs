fn main() {
    let r;
    {
        let ciudad = String::from("Bogotá");
        r = &ciudad;
        println!("{r}");
    }
}
