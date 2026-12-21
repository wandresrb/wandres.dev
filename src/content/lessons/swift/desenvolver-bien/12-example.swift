guard
    let usuario = sesion.usuario,
    let correo = usuario.correo,       // usa el ligado anterior
    !correo.isEmpty,                   // condición booleana en la misma lista
    let plan = catalogo[usuario.planID]
else {
    return .noDisponible
}
return .listo(usuario: usuario, correo: correo, plan: plan)
