const paises = defineCollection({
  loader: async () => {
    const res = await fetch('https://restcountries.com/v3.1/all');
    if (!res.ok) throw new Error(`La API respondio ${res.status}`);
    const datos = await res.json();
    return datos.map((pais) => ({
      id: pais.cca3,
      nombre: pais.name.common,
      region: pais.region,
      poblacion: pais.population,
    }));
  },
  schema: z.object({
    id: z.string(),
    nombre: z.string(),
    region: z.string(),
    poblacion: z.number(),
  }),
});
