@RenameColumn(tableName = "notas", fromColumnName = "cuerpo", toColumnName = "contenido")
@DeleteColumn(tableName = "notas", columnName = "obsoleta")
class MigracionUnoADos : AutoMigrationSpec

// y en la anotación:
// autoMigrations = [AutoMigration(from = 1, to = 2, spec = MigracionUnoADos::class)]
