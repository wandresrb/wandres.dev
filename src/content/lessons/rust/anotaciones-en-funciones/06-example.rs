fn main() {
    let largo = String::from("una cadena bien larga");
    let elegida;
    {
        let corto = String::from("breve");
        elegida = mas_larga(&largo, &corto);   // 'a = intersección: dura lo que `corto`
        println!("{elegida}");                 // OK: `corto` aún vive aquí
    } // muere `corto`, y con él la región 'a
    // println!("{elegida}");                   // ERROR: 'a ya terminó
}
