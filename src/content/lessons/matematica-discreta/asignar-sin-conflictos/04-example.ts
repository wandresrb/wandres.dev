const expandir = (cap: Map<string, number>, puede: (r: string) => string[]) =>
  new Map([...cap].flatMap(([r, k]) =>
    Array.from({ length: k }, (_, i) => [`${r}#${i}`, puede(r)] as const)))
