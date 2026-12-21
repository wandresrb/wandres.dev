schema: z.object({
  slug: z.string().transform((s) => s.toLowerCase()),
  pubDate: z.coerce.date(),
  updated: z.coerce.date(),
}).refine((d) => d.updated >= d.pubDate, {
  message: 'updated no puede ser anterior a pubDate',
}),
