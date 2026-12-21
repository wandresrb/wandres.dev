import org.jspecify.annotations.NullMarked;
import org.jspecify.annotations.Nullable;

@NullMarked                       // todo es no nulo salvo marca explicita
public class Registro {
    public String obligatorio(String clave) { ... }   // llega como String
    public @Nullable String opcional(String clave) { ... } // llega como String?
}
