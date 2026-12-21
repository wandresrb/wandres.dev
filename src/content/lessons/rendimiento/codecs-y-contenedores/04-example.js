const v = document.createElement('video');
// Devuelve "probably", "maybe" o "" (cadena vacía = no)
console.log(v.canPlayType('video/mp4; codecs="av01.0.05M.08"'));
console.log(v.canPlayType('video/mp4; codecs="hvc1.1.6.L93.B0"'));
