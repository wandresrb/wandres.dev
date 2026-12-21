// dentro del worker: inventario honesto
typeof self;             // 'object'
typeof window;           // 'undefined'
typeof document;         // 'undefined'
typeof localStorage;     // 'undefined'  <- sincrono, prohibido aqui

typeof fetch;            // 'function'
typeof indexedDB;        // 'object'
typeof caches;           // 'object'
typeof WebSocket;        // 'function'
typeof WebAssembly;      // 'object'
typeof crypto.subtle;    // 'object'
typeof Atomics.wait;     // 'function'  <- y aqui SI se puede llamar
