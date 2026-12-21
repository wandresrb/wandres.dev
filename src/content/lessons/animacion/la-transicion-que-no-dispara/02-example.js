// Falla: el elemento aparece de golpe.
const aviso = document.createElement('div');
aviso.className = 'aviso';        // opacity: 0; transition: opacity 300ms;
document.body.append(aviso);
aviso.classList.add('visible');   // opacity: 1;
