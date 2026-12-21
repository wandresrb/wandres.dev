// isla-perezosa.js
class IslaPerezosa extends HTMLElement {
  #hidratada = false;
  #control = new AbortController();

  connectedCallback() {
    const cuando = this.getAttribute('cuando') ?? 'idle';

    if (cuando === 'load') {
      this.#hidratar();
      return;
    }

    if (cuando === 'idle') {
      const enReposo =
        window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200));
      // El plazo evita que se posponga para siempre en un movil
      // que nunca esta ocioso.
      enReposo(() => this.#hidratar(), { timeout: 3000 });
      return;
    }

    if (cuando === 'visible') {
      const observador = new IntersectionObserver(
        (entradas) => {
          if (!entradas.some((e) => e.isIntersecting)) return;
          observador.disconnect();
          this.#hidratar();
        },
        { rootMargin: '250px' }
      );
      observador.observe(this);
      this.#control.signal.addEventListener('abort', () =>
        observador.disconnect()
      );
      return;
    }

    if (cuando === 'media') {
      const consulta = matchMedia(this.getAttribute('media') ?? 'all');
      const comprobar = () => consulta.matches && this.#hidratar();
      comprobar();
      consulta.addEventListener('change', comprobar, {
        signal: this.#control.signal,
      });
      return;
    }

    if (cuando === 'interaccion') {
      const { signal } = this.#control;
      const alInteractuar = async (evento) => {
        this.#control.abort();          // quita los cuatro de golpe
        await this.#hidratar();
        this.#reproducir(evento);
      };
      for (const tipo of ['pointerdown', 'focusin', 'keydown']) {
        this.addEventListener(tipo, alInteractuar, { signal });
      }
      // La precarga del modulo al pasar el raton: cuando llegue el
      // clic, el codigo ya esta descargado.
      this.addEventListener('pointerenter', () => this.#precargar(), {
        signal,
        once: true,
      });
    }
  }

  disconnectedCallback() {
    this.#control.abort();
  }

  #precargar() {
    const url = this.getAttribute('modulo');
    if (url) import(/* @vite-ignore */ url);
  }

  async #hidratar() {
    if (this.#hidratada) return;
    this.#hidratada = true;
    performance.mark('isla:' + this.id + ':inicio');

    const url = this.getAttribute('modulo');
    const { montar } = await import(/* @vite-ignore */ url);
    const props = JSON.parse(this.getAttribute('props') ?? '{}');
    montar(this, props);

    performance.mark('isla:' + this.id + ':fin');
    performance.measure(
      'isla:' + this.id,
      'isla:' + this.id + ':inicio',
      'isla:' + this.id + ':fin'
    );
  }

  #reproducir(evento) {
    // Reproduccion aproximada: un pointerdown que iba a ser un clic
    // se reemite como clic sobre el mismo objetivo.
    if (evento.type !== 'pointerdown') return;
    evento.target.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true })
    );
  }
}

customElements.define('isla-perezosa', IslaPerezosa);
