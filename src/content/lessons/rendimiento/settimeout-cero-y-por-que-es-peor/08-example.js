// Correcto: hacer el cambio visual, esperar a que se pinte, y despues trabajar
elemento.classList.add('activo');
requestAnimationFrame(() => {
requestAnimationFrame(() => {
    // Aqui el fotograma con 'activo' ya se presento
    hacerTrabajoPesado();
});
});
