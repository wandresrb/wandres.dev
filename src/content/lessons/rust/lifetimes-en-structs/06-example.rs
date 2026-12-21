fn main() {
    let parser;
    {
        let texto = String::from("clave=valor");
        parser = Parser { input: &texto, pos: 0 };   // 'a = región de `texto`
        // ... usar `parser` aquí sería válido
    } // muere `texto`: su buffer se libera
    // println!("{}", parser.input);   // ERROR E0597: `texto` does not live long enough
}
