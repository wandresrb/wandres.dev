  informe(): Array<{ nombre: string; ms: number; pct: number }> {
    let total = 0;
    for (const ms of this.medias.values()) total += ms;
    return this.orden
      .filter((n) => this.medias.has(n))
      .map((nombre) => {
        const ms = this.medias.get(nombre)!;
        return { nombre, ms, pct: total > 0 ? (ms / total) * 100 : 0 };
      })
      .sort((a, b) => b.ms - a.ms);
  }
