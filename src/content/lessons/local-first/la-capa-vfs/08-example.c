/* Cambiar la predeterminada del proceso entero */
sqlite3_vfs_register(sqlite3_vfs_find("unix-excl"), 1);

/* O elegirla solo para esta conexion */
int rc = sqlite3_open_v2("demo.db", &db, SQLITE_OPEN_READWRITE, "unix-none");
