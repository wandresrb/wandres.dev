turbo run build --dry-run             # tabla legible con el hash de cada tarea
turbo run build --dry=json            # el mismo plan en json, para diffs
turbo run build --force               # ignora la cache y reejecuta todo
turbo run build --output-logs=errors-only
