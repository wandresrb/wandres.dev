val Context.ajustes: DataStore<Preferences> by preferencesDataStore(
    name = "ajustes",
    produceMigrations = { ctx ->
        listOf(SharedPreferencesMigration(ctx, "ajustes_antiguos"))
    },
)
