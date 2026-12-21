// flujo continuo: muchas emisiones a lo largo del tiempo -> from
const precios = from(streamDePrecios); // Accessor<Precio | undefined>

// valor asincrono unico con estados de carga y error -> createResource
const [usuario] = createResource(() => fetch(url).then((r) => r.json()));
