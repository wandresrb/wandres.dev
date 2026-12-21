// FileSystemHandle — común a los dos tipos
handle.kind;                    // 'file' | 'directory'
handle.name;
await handle.isSameEntry(otro);

// FileSystemDirectoryHandle
await dir.getFileHandle(nombre, { create: true });
await dir.getDirectoryHandle(nombre, { create: true });
await dir.removeEntry(nombre, { recursive: true });
await dir.resolve(descendiente);
for await (const [nombre, h] of dir.entries()) { /* ... */ }

// FileSystemFileHandle
await file.getFile();           // leer
await file.createWritable();    // escribir
