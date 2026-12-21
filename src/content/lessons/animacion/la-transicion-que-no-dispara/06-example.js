const aviso = document.createElement('div');
aviso.className = 'aviso';
document.body.append(aviso);

// Fuerza aqui el calculo de estilo: el elemento adquiere
// su estilo anterior al cambio, con opacity 0.
getComputedStyle(aviso).opacity;

aviso.classList.add('visible');   // ahora si hay dos valores que comparar
