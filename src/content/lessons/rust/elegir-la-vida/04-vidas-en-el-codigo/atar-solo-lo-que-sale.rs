fn main() {
    let ruta = String::from("/docs/notas.txt");
    let r;
    {
        let prefijo = String::from("/docs/");
        r = sin_prefijo(&ruta, &prefijo);
    }
    println!("{r}");
}
