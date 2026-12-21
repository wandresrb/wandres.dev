const sortear = (personas: string[], barajar: (xs: string[]) => string[]) => {
  for (;;) {
    const reparto = barajar(personas)
    if (reparto.every((x, i) => x !== personas[i])) return reparto
  }
}
