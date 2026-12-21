fn ejemplo() {
    let mut a = Almacen::new().expect("sin memoria");
    a.insertar(1, 100);
    let b = a;                 // la propiedad se mueve a b
    // a.insertar(2, 200);     // ERROR de compilacion: a fue movido
    assert_eq!(b.obtener(1), Some(100));
} // aqui corre Drop de b: ctx_free una sola vez, sin fuga
