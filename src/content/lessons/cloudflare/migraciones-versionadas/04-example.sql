-- migrations/0001_crear_tabla_usuarios.sql
CREATE TABLE usuarios (
  id         INTEGER PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  creado_en  INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX idx_usuarios_email ON usuarios(email);
