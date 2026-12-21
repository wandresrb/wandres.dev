class VideoFachada extends HTMLElement {
  connectedCallback() {
    const id = this.getAttribute('video');
    const titulo = this.getAttribute('titulo') || 'Reproducir video';
    if (!id || this.querySelector('button')) return;

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'fachada-boton';
    // Un boton de verdad: accesible por teclado y anunciado por lectores.
    boton.setAttribute('aria-label', titulo);
    boton.innerHTML = '<span class="fachada-triangulo" aria-hidden="true"></span>';
    this.append(boton);

    // Intencion debil: preparar la conexion, no cargar nada.
    const preparar = () => {
      this.#preconectar();
      this.removeEventListener('pointerenter', preparar);
      this.removeEventListener('focusin', preparar);
    };
    this.addEventListener('pointerenter', preparar, { once: true });
    this.addEventListener('focusin', preparar, { once: true });

    // Intencion fuerte: cargar de verdad.
    boton.addEventListener('click', () => this.#activar(id, titulo));
  }

  #preconectar() {
    for (const origen of [
      'https://www.youtube-nocookie.com',
      'https://i.ytimg.com',
      'https://www.google.com',
    ]) {
      const l = document.createElement('link');
      l.rel = 'preconnect';
      l.href = origen;
      document.head.append(l);
    }
  }

  #activar(id, titulo) {
    const marco = document.createElement('iframe');
    marco.src =
      `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    marco.title = titulo;
    marco.allow =
      'accelerometer; autoplay; encrypted-media; picture-in-picture';
    marco.allowFullscreen = true;
    marco.loading = 'eager';
    this.replaceChildren(marco);
    // El foco viaja al reproductor: quien llego con el teclado sigue ahi.
    marco.focus();
  }
}

customElements.define('video-fachada', VideoFachada);
