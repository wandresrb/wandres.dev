const ordenadas = [...escena.figuras].sort((a, b) => a.z - b.z);
for (const f of ordenadas) pintarFigura(f);
