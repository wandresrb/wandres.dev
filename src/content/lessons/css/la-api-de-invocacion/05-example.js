const video = document.querySelector('#video-principal');

video.addEventListener('command', (e) => {
  if (e.command === '--reproducir') video.play();
  if (e.command === '--pausar') video.pause();
});
