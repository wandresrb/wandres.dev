public final class Registro {
    public static final Registro INSTANCE;
    private final List<Destino> destinos;
    private Nivel nivel;

    private Registro() {
        this.destinos = new ArrayList<Destino>();
        this.nivel = Nivel.INFO;
        this.destinos.add(new ConsolaDestino());
    }

    static { INSTANCE = new Registro(); }

    public final void log(String mensaje) { /* ... */ }
}
