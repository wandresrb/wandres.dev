fn main() {
    let r;
    {
        let texto = String::from("ERROR red: caída");
        r = Registro {
            nivel: &texto[..5],
            origen: &texto[6..9],
            mensaje: &texto[11..],
        };
        println!("{}: {}", r.origen, r.mensaje);
    }
}
