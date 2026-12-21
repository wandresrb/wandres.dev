const esquemaEmail = z.string().trim().toLowerCase().email().brand<"Email">();
type Email = z.infer<typeof esquemaEmail>;
