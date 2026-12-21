// key equivocada: apunta a un campo que cambia -> todo parece nuevo y remonta
setState("filas", reconcile(frescas, { key: "actualizado" }));

// key correcta: apunta al identificador inmutable -> preserva lo que persiste
setState("filas", reconcile(frescas, { key: "id" }));
