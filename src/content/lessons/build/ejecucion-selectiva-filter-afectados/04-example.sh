turbo run test --filter=...[origin/main]   # lo cambiado y sus dependientes
turbo run build --filter=[HEAD^1]          # solo lo tocado en el ultimo commit
