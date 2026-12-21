val filtrada = consulta {
    tabla = "pedidos"
    if (soloRecientes) donde("fecha > '2026-01-01'")
    for (estado in estadosPermitidos) donde("estado = '$estado'")
}
