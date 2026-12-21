-- El tamano de pagina se fija al crear la base y no despues
PRAGMA page_size = 8192;

-- Cache en kibibytes cuando el valor es negativo. Elige a sabiendas
PRAGMA cache_size = -32000;

-- Que los temporales no salgan a fichero si no hace falta
PRAGMA temp_store = MEMORY;
