fn main() {
    let a = String::from("abeto");
    let r;
    {
        let b = "pino";
        r = mas_largo(&a, b);
    }
    println!("{r}");
}
