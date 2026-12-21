// Capa minima sobre IndexedDB con promesas y migraciones por version
function abrirBase(nombre, version, migraciones) {
  return new Promise((resolver, rechazar) => {
    const peticion = indexedDB.open(nombre, version);

    peticion.onupgradeneeded = (e) => {
      const db = peticion.result;
      const desde = e.oldVersion;
      console.log('Migrando de la version', desde, 'a la', e.newVersion);
      for (let v = desde + 1; v <= e.newVersion; v++) {
        migraciones[v]?.(db, peticion.transaction);
      }
    };

    peticion.onsuccess = () => {
      const db = peticion.result;
      // Si otra pestaña sube la version, hay que cerrar esta conexion
      db.onversionchange = () => {
        db.close();
        console.warn('La base se actualizo en otra pestaña. Recarga.');
      };
      resolver(db);
    };
    peticion.onerror = () => rechazar(peticion.error);
    peticion.onblocked = () => console.warn('Otra pestaña tiene la base abierta con version antigua.');
  });
}

function transaccion(db, almacenes, modo, trabajo) {
  return new Promise((resolver, rechazar) => {
    const tx = db.transaction(almacenes, modo);
    let resultado;
    tx.oncomplete = () => resolver(resultado);
    tx.onerror = () => rechazar(tx.error);
    tx.onabort = () => rechazar(tx.error || new Error('Transaccion abortada'));
    resultado = trabajo(tx);
  });
}

const promesa = (peticion) => new Promise((res, rec) => {
  peticion.onsuccess = () => res(peticion.result);
  peticion.onerror = () => rec(peticion.error);
});

// Uso completo y ejecutable
const db = await abrirBase('demo-devtools', 2, {
  1: (db) => {
    const s = db.createObjectStore('pedidos', { keyPath: 'id', autoIncrement: true });
    s.createIndex('por-cliente', 'clienteId', { unique: false });
  },
  2: (db, tx) => {
    tx.objectStore('pedidos').createIndex('por-fecha', 'fecha', { unique: false });
  }
});

await transaccion(db, ['pedidos'], 'readwrite', (tx) => {
  const s = tx.objectStore('pedidos');
  s.put({ clienteId: 7, fecha: new Date('2026-03-01'), total: 42 });
  s.put({ clienteId: 7, fecha: new Date('2026-04-15'), total: 19 });
  s.put({ clienteId: 9, fecha: new Date('2026-05-02'), total: 88 });
});

const delCliente7 = await transaccion(db, ['pedidos'], 'readonly', (tx) =>
  promesa(tx.objectStore('pedidos').index('por-cliente').getAll(7)));
console.table(delCliente7);
console.log('Abre el panel de aplicacion y busca la base "demo-devtools".');
