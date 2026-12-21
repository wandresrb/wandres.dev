delays: {
  ESPERA: ({ context }) => {
    const base = Math.min(20_000, 2 ** context.intentos * 400)
    return Math.round(base / 2 + Math.random() * (base / 2))
  },
}
