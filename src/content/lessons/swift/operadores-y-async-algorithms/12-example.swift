let busquedas = teclado.debounce(for: .milliseconds(300))
for await texto in busquedas { await buscar(texto) }
