const meta = doc.getMap("meta");

meta.set("titulo", "Borrador");
meta.set("etiquetas", new Y.Array()); // anidar tipos si quieres fusion dentro
meta.get("titulo");
meta.has("titulo");
meta.delete("titulo");
meta.clear();

meta.size;
meta.toJSON();
for (const [clave, valor] of meta) { /* ... */ }
