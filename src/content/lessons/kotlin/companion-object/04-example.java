public final class Peticion {
    public static final Peticion.Fabrica Fabrica;
    static { Fabrica = new Peticion.Fabrica(null); }

    public static final class Fabrica implements Comparador<Peticion> {
        public final Peticion de(String url) { /* ... */ }
    }
}
