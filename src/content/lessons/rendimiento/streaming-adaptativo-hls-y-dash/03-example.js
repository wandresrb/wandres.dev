const video = document.getElementById('reproductor');
const fuente = '/vod/clip/master.m3u8';

if (video.canPlayType('application/vnd.apple.mpegurl')) {
  // Safari: soporte nativo, cero JavaScript adicional
  video.src = fuente;
} else {
  // Resto de navegadores: Media Source Extensions
  const { default: Hls } = await import('hls.js');
  if (Hls.isSupported()) {
    const hls = new Hls({ maxBufferLength: 30 });
    hls.loadSource(fuente);
    hls.attachMedia(video);
  } else {
    video.src = '/vod/clip/respaldo-720.mp4'; // MP4 progresivo como último recurso
  }
}
