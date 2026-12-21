fn procesa(fallar: bool) -> Result<(), String> {
    let _recurso = Ruidoso("recurso");
    if fallar {
        return Err("fallo temprano".into()); // `_recurso` se libera aquí igual
    }
    trabajo()?;   // si `?` propaga el error, `_recurso` se libera al salir
    Ok(())
}
