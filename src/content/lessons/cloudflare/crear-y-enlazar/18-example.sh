# confirma que la tabla existe en la base local
wrangler d1 execute mi-app --local --command "SELECT name FROM sqlite_master WHERE type = 'table'"
