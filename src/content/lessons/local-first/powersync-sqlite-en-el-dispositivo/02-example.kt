// El esquema de cliente se declara, no se migra: las vistas se recrean solas
val AppSchema = Schema(
  listOf(
    Table(
      name = "todos",
      columns = listOf(
        Column.text("list_id"),
        Column.text("description"),
        Column.integer("completed"),
      ),
      indexes = listOf(Index("list", listOf(IndexedColumn.descending("list_id")))),
    ),
  ),
)

// Consulta reactiva: se reejecuta cuando cambian las tablas de las que depende
fun listasPendientes(): Flow<List<ListItem>> =
  db.watch("SELECT * FROM lists WHERE state = ?", listOf("pending")) { fila ->
    ListItem(id = fila.getString("id"), name = fila.getString("name"))
  }
