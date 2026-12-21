fn construir() -> Autoref {          // ¿que lifetime tendria el campo vista?
    let dato = String::from("hola mundo");
    let vista = &dato[0..4];         // vista presta de dato, que vive en el stack local...
    Autoref { dato, vista }          // ...pero `dato` SE MUEVE al struct: vista quedaria colgante
}                                    // ERROR: no se puede devolver un prestamo de un local
