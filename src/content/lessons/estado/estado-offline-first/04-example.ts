async function drenarCola() {
  for (const m of await leerCola()) {          // en orden de llegada
    try {
      const real = await enviar(m)             // POST/PUT/DELETE al servidor
      store.reconciliar(m.id, real)            // sustituye id local por id real
      await quitarDeCola(m.id)
    } catch (e) {
      m.intentos++
      await esperar(backoff(m.intentos))       // 1s, 2s, 4s, 8s...
      break                                    // corta el drenado, reintenta luego
    }
  }
}

window.addEventListener('online', drenarCola)  // reconexion dispara el drenado
