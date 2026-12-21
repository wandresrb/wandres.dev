val nivel = when {
    intentos == 0                 -> Aviso.Ninguno
    intentos < 3 && sinConexion   -> Aviso.Reintentando
    else                          -> Aviso.Bloqueado
}
