CREATE TABLE proyecto (
  id          INTEGER PRIMARY KEY,
  nombre      TEXT    NOT NULL CHECK (length(nombre) BETWEEN 1 AND 200),
  creado_en   INTEGER NOT NULL,                    -- segundos desde la época
  archivado   INTEGER NOT NULL DEFAULT 0 CHECK (archivado IN (0, 1)),
  carpeta_id  INTEGER REFERENCES carpeta(id) ON DELETE CASCADE
) STRICT;
