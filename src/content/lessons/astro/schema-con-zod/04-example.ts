schema: z.object({
  title: z.string(),
  seo: z.object({
    canonical: z.string().url().optional(),
    noindex: z.boolean().default(false),
  }),
  creditos: z.array(z.object({ nombre: z.string(), rol: z.string() })),
}),
