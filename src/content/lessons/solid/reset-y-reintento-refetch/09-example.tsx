const [datos, { refetch }] = createResource(fuente, async (id, info) => {
  const forzar = info.refetching === "sin-cache"; // valor pasado a refetch
  const url = forzar ? `/api/x/${id}?fresh=1` : `/api/x/${id}`;
  const res = await fetch(url, { cache: forzar ? "no-store" : "default" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
});

// en el fallback: reintenta saltando la cache
<button onClick={() => { refetch("sin-cache"); reset(); }}>Reintentar sin caché</button>;
