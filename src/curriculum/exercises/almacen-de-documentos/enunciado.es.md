# Un almacén de documentos

Cargar un documento es caro. `src/biblioteca.hpp` trae `Documento`, y cada vez que construyes uno cuenta como una carga.

Varias pestañas pueden tener abierto el mismo documento. Debe haber una sola copia en memoria mientras alguien lo use, y debe liberarse cuando se cierre la última pestaña. Escribe en `src/solution.hpp`:

**`Almacen`**

- `abre(nombre)` devuelve un `std::shared_ptr<const Documento>`. Si ese documento sigue vivo, devuelve el mismo objeto. Si no, lo carga con `std::make_shared<const Documento>(nombre)`.
- La caché no debe mantener vivo un documento por sí sola: si nadie más lo usa, debe morir. Usa `std::weak_ptr`.
- `en_memoria()` dice cuántos documentos de la caché siguen vivos.

**`palabras(texto)`**

- Recibe un `std::string_view` y devuelve un `std::vector<std::string_view>` con cada palabra, separadas por uno o más espacios. No devuelve palabras vacías.
- No copia caracteres: cada vista debe apuntar dentro del texto original. Los tests lo comprueban.

No cambies `src/biblioteca.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
