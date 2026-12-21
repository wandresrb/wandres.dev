const a = await datos.getFileHandle('db.sqlite', { create: true });
const b = await datos.getFileHandle('db.sqlite');

a === b;                    // false
await a.isSameEntry(b);     // true
await raiz.resolve(a);      // ['datos', 'db.sqlite']
await datos.resolve(a);     // ['db.sqlite']
