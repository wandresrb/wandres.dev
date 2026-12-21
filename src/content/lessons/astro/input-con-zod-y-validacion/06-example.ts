input: z.object({
  email: z.string().email().transform((s) => s.trim().toLowerCase()),
  clave: z.string().min(8),
  claveRepe: z.string(),
}).refine((d) => d.clave === d.claveRepe, {
  message: 'Las claves no coinciden',
  path: ['claveRepe'],
}),
