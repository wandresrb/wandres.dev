// Analizable: literal. El bundler crea el chunk del modulo destino.
const mod = await import("./features/export-pdf.ts");

// Opaco: el argumento se decide en runtime; el bundler no sabe que empaquetar.
const nombre = obtenerFeature();
const mod2 = await import(nombre); // sin chunk predecible; puede avisar o fallar
