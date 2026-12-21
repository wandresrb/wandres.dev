fn procesar(entrada: Option<i32>) -> i32 {
    let Some(valor) = entrada else {
        return -1; // obligado a salir: el else no puede "seguir"
    };
    // aquí `valor` vive en el scope normal, ya desenvuelto
    valor * 2
}
