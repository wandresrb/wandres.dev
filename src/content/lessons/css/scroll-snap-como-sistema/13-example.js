const carrusel = document.querySelector('.carrusel');
const paso = () => carrusel.querySelector('article').getBoundingClientRect().width + 16;

document.querySelector('#siguiente').addEventListener('click', () => {
  carrusel.scrollBy({ left: paso(), behavior: 'smooth' });
});
