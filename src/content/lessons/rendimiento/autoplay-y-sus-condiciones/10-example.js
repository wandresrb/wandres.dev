const io = new IntersectionObserver(([e]) => {
if (e.isIntersecting) e.target.play().catch(() => {});
else e.target.pause();
}, { threshold: 0.1 });
io.observe(document.querySelector('.video-fondo'));
