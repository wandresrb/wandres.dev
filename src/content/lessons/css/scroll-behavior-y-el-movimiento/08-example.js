const suave = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
elemento.scrollIntoView({ behavior: suave ? 'smooth' : 'instant', block: 'start' });
