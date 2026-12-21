const img = new Image();
img.crossOrigin = 'anonymous';   // 1. pedirlo desde el cliente, ANTES de src
img.src = 'https://cdn.example/foto.jpg';
