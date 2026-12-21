-- 1 · crear la tabla nueva con la forma que quieres
CREATE TABLE proyecto_nueva (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL CHECK (length(nombre) <= 200),
  creado_en INTEGER NOT NULL
) STRICT;

-- 2 · copiar los datos, transformando lo que haga falta
INSERT INTO proyecto_nueva (id, nombre, creado_en)
  SELECT id, substr(nombre, 1, 200), COALESCE(creado_en, 0) FROM proyecto;

-- 3 · sustituir
DROP TABLE proyecto;
ALTER TABLE proyecto_nueva RENAME TO proyecto;

-- 4 · y volver a crear los índices y disparadores, que se fueron con la tabla
CREATE INDEX idx_proyecto_creado ON proyecto(creado_en);
