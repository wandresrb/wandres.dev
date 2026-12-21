export const server = {
  suscribir: defineAction({
    accept: 'form',
    input: z.object({
      email: z.string().email(),
      acepta: z.boolean(),
      intereses: z.array(z.string()).optional(),
    }),
    handler: async (input) => {
      // input ya no es FormData: es un objeto tipado
      return await altaBoletin(input);
    },
  }),
};
