import org.jspecify.annotations.NullMarked;
import org.jspecify.annotations.Nullable;

@NullMarked
public final class Registro {
    public String obligatorio(String clave) { ... }
    public @Nullable String opcional(String clave) { ... }
    public List<@Nullable String> parciales() { ... }
}
