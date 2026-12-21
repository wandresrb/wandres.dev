const marca = document.createElement('div');
marca.dataset.herramienta = 'mias';
marca.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none';
// Y para limpiar cualquier resto olvidado:
// document.querySelectorAll('[data-herramienta="mias"]').forEach(e => e.remove());
