val Context.ajustes: DataStore<Preferences> by preferencesDataStore(
    name = "ajustes",
    corruptionHandler = ReplaceFileCorruptionHandler { emptyPreferences() },
)
