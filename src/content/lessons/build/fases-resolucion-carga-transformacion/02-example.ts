// La resolucion decide la identidad de un nodo
resolver("./boton", "/src/app.ts")   // -> "/src/boton.tsx"  (relativo)
resolver("react", "/src/app.ts")     // -> "/node_modules/react/index.js"  (bare)
resolver("virtual:datos", importer)  // -> "\0virtual:datos"  (sin archivo)
