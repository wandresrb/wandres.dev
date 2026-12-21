const reducido = matchMedia('(prefers-reduced-motion: reduce)');
for (const v of document.querySelectorAll('video[loop][muted]')) {
if (reducido.matches) v.controls = true;   // el usuario decide
else v.play().catch(() => { v.controls = true; });
}
