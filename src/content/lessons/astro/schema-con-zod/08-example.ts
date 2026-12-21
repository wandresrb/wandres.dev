schema: z.object({
  title: z.string().min(1),
  pubDate: z.coerce.date(),
  estado: z.enum(['borrador', 'publicado', 'archivado']),
  canonical: z.string().url().optional(),
}),
