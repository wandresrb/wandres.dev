fn main() {
    let a = String::from("abeto");
    let r;
    {
        let b = String::from("pino");
        r = mas_largo(&a, &b);
        println!("{r}");
    }
}
