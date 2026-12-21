const noticias = defineCollection({
  loader: apiLoader('https://api.ejemplo.com/noticias'),
  schema: z.object({ id: z.string(), titular: z.string() }),
});
