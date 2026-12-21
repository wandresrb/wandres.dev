// Pesimista: la UI espera a la red
async function darMeGustaPesimista() {
  setCargando(true);
  const real = await api.darMeGusta(postId); // el usuario espera aqui
  setMeGusta(real.meGusta);
  setCargando(false);
}

// Optimista: la UI se adelanta a la red
async function darMeGustaOptimista() {
  setMeGusta(true);            // 1. predice y pinta ya
  await api.darMeGusta(postId); // 2. confirma despues, en segundo plano
}
