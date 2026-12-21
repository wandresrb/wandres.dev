const idx = tx.objectStore("notas").index("por_fecha");

idx.get(rango);              // solo el primero, no una lista
idx.getAll(rango, 20);       // los veinte primeros del rango
idx.getAllKeys(rango, 20);   // sus claves primarias, sin deserializar valores
idx.count(rango);            // cuenta en el indice, sin leer registros
