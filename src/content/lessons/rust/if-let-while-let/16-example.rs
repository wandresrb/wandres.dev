// la "pirámide de la perdición" de antes
if let Some(usuario) = sesion {
    if let Some(rol) = usuario.rol {
        if rol.es_admin {
            conceder_acceso();
        }
    }
}
