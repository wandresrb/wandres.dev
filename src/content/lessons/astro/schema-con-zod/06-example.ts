schema: z.object({
  title: z.string(),
  description: z.string().optional(),
  draft: z.boolean().default(false),
  pubDate: z.date(),
}),
