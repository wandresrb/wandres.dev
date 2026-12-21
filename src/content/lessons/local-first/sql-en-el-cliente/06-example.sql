-- Compuesto: filtra por carpeta y devuelve ya ordenado por fecha
CREATE INDEX idx_doc_carpeta_fecha ON documentos(carpeta_id, modificado_en DESC);

-- Parcial: solo lo que la interfaz consulta a diario
CREATE INDEX idx_doc_activos ON documentos(modificado_en DESC) WHERE archivado = 0;

-- Sobre expresion: busqueda por titulo sin distinguir mayusculas
CREATE INDEX idx_doc_titulo_norm ON documentos(lower(titulo));
