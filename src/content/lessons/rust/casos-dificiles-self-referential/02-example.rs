struct AutoRef {
    datos: String,
    vista: &str,   // quiere apuntar a datos, pero... con que lifetime?
}
