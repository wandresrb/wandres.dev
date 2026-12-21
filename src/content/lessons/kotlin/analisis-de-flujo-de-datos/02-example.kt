fun describir(v: Any?): Int {
    if (v == null) return 0
    // aqui la informacion de flujo dice: v no es nulo
    if (v !is CharSequence) return -1
    // aqui dice ademas: v es CharSequence
    return v.length
}
