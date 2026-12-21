const tx = db.transaction('paginas', 'readwrite');
tx.objectStore('paginas').put(bloqueA, 5000);

await fetch('/telemetria');            // cede el turno al bucle de eventos

tx.objectStore('paginas').put(bloqueB, 5001);   // TransactionInactiveError
