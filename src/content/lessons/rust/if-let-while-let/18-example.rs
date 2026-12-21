// Rust 2024: una sola condición, plana y legible
if let Some(usuario) = sesion
    && let Some(rol) = usuario.rol
    && rol.es_admin
{
    conceder_acceso();
}
