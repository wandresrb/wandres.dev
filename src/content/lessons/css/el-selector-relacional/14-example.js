const hayHas = CSS.supports('selector(:has(*))');
document.documentElement.classList.toggle('sin-has', !hayHas);
