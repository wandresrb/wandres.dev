const [feed, { refetch }] = createResource(async (_fuente, info) => {
  const silenciosa = info.refetching === "silenciosa";
  // ajusta el comportamiento segun el motivo de la recarga
  return traerFeed({ mostrarSpinner: !silenciosa });
});

refetch("silenciosa"); // info.refetching sera "silenciosa" en el fetcher
