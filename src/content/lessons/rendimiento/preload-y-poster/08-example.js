const marco = document.querySelector('.marco-video');
marco.querySelector('video').addEventListener('playing', () => {
  marco.classList.add('reproduciendo');
}, { once: true });
