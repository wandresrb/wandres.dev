await datos.removeEntry('journal.wal');
await raiz.removeEntry('adjuntos');                    // InvalidModificationError
await raiz.removeEntry('adjuntos', { recursive: true }); // ahora sí
