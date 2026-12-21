macro_rules! nuevo_registro {
    () => {
        // funciona aunque el usuario no haya importado nada de este crate
        $crate::registro::Registro::new()
    };
}
