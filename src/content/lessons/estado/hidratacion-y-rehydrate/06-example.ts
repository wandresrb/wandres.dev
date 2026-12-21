addEventListener('pagehide', () => {          // la pestana esta a punto de morir
  clearTimeout(temporizador)                  // cancela el debounce pendiente
  localStorage.setItem(clave, JSON.stringify(store.getState())) // vuelca ya
})
