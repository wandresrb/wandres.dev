// cascada accidental: la segunda espera a la primera sin necesitarla
const usuario = createAsync(() => fetchUsuario(id()))
const ajustes = createAsync(() => fetchAjustes(usuario().cuenta))  // encadenado

// version paralela: solo se encadena lo que de verdad depende
const cuenta = createAsync(() => fetchCuenta(id()))
const perfil = createAsync(() => fetchPerfil(id()))   // arranca a la vez
