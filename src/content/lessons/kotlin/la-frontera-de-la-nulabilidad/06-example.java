public static final void saludar(String nombre) {
    Intrinsics.checkNotNullParameter(nombre, "nombre");
    System.out.println("hola " + nombre);
}
