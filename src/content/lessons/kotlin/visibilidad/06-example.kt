open class Base {
    protected open fun paso() {}
}

class Publica : Base() {
    public override fun paso() {}     // ampliar de protected a public: legal
}

class Rota : Base() {
    // private override fun paso() {} // error: no se puede reducir la visibilidad
}
