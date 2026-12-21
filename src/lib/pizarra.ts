export type Herramienta =
  "lapiz" | "flecha" | "rectangulo" | "texto" | "borrador";

export type Pizarra = {
  cargar: () => void;
  borrar: () => void;
  deshacer: () => void;
  herramienta: (h: Herramienta) => void;
  color: (c: string | null) => void;
  destruir: () => void;
};

export function montarPizarra(
  lienzo: HTMLCanvasElement,
  clave: () => string,
): Pizarra {
  const ctx = lienzo.getContext("2d")!;
  let herramienta: Herramienta = "lapiz";
  let color: string | null = null;
  let dibujando = false;
  let inicio: readonly [number, number] = [0, 0];
  let foto: ImageData | null = null;
  const historial: ImageData[] = [];
  let campo: HTMLInputElement | null = null;

  const tinta = () => color ?? getComputedStyle(lienzo).color;
  const escala = () => devicePixelRatio || 1;
  const pincel = () => {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalCompositeOperation =
      herramienta === "borrador" ? "destination-out" : "source-over";
    ctx.lineWidth = herramienta === "borrador" ? 22 : 2.5;
    ctx.strokeStyle = tinta();
    ctx.fillStyle = tinta();
  };
  const guardar = () => {
    try {
      localStorage.setItem(clave(), lienzo.toDataURL("image/png"));
    } catch {}
  };
  const recordar = () => {
    historial.push(ctx.getImageData(0, 0, lienzo.width, lienzo.height));
    if (historial.length > 40) historial.shift();
  };
  const cargar = () => {
    const r = lienzo.getBoundingClientRect();
    lienzo.width = Math.round(r.width * escala());
    lienzo.height = Math.round(r.height * escala());
    ctx.setTransform(escala(), 0, 0, escala(), 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    historial.length = 0;
    let guardado: string | null = null;
    try {
      guardado = localStorage.getItem(clave());
    } catch {}
    if (!guardado) return;
    const img = new Image();
    img.onload = () => {
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(img, 0, 0, lienzo.clientWidth, lienzo.clientHeight);
    };
    img.src = guardado;
  };
  const punto = (e: PointerEvent) => {
    const r = lienzo.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  const forma = (x: number, y: number) => {
    const [x0, y0] = inicio;
    ctx.beginPath();
    if (herramienta === "rectangulo") ctx.strokeRect(x0, y0, x - x0, y - y0);
    else {
      ctx.moveTo(x0, y0);
      ctx.lineTo(x, y);
      const angulo = Math.atan2(y - y0, x - x0);
      for (const lado of [-1, 1]) {
        ctx.moveTo(x, y);
        ctx.lineTo(
          x - 12 * Math.cos(angulo + (lado * Math.PI) / 7),
          y - 12 * Math.sin(angulo + (lado * Math.PI) / 7),
        );
      }
    }
    ctx.stroke();
  };
  const escribir = (x: number, y: number) => {
    campo?.blur();
    const padre = lienzo.parentElement!;
    const entrada = document.createElement("input");
    entrada.type = "text";
    entrada.className = "pizarra-campo";
    entrada.setAttribute("aria-label", "Texto para la pizarra");
    entrada.style.left = `${lienzo.offsetLeft + x}px`;
    entrada.style.top = `${lienzo.offsetTop + y - 14}px`;
    entrada.style.color = tinta();
    padre.append(entrada);
    campo = entrada;
    const fijar = () => {
      if (campo !== entrada) return;
      campo = null;
      const texto = entrada.value.trim();
      entrada.remove();
      if (!texto) return;
      recordar();
      pincel();
      ctx.font = `600 18px ${getComputedStyle(lienzo).fontFamily}`;
      ctx.textBaseline = "middle";
      ctx.fillText(texto, x, y);
      guardar();
    };
    entrada.addEventListener("keydown", (e) => {
      if (e.key === "Enter") fijar();
      if (e.key === "Escape") {
        entrada.value = "";
        fijar();
      }
    });
    entrada.addEventListener("blur", fijar);
    requestAnimationFrame(() => entrada.focus());
  };

  const bajar = (e: PointerEvent) => {
    const [x, y] = punto(e);
    if (herramienta === "texto") {
      e.preventDefault();
      escribir(x, y);
      return;
    }
    dibujando = true;
    lienzo.setPointerCapture(e.pointerId);
    recordar();
    pincel();
    inicio = [x, y];
    if (herramienta === "flecha" || herramienta === "rectangulo")
      foto = ctx.getImageData(0, 0, lienzo.width, lienzo.height);
    else {
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };
  const mover = (e: PointerEvent) => {
    if (!dibujando) return;
    const [x, y] = punto(e);
    if (foto) {
      ctx.putImageData(foto, 0, 0);
      forma(x, y);
    } else {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };
  const soltar = () => {
    if (!dibujando) return;
    dibujando = false;
    foto = null;
    guardar();
  };
  lienzo.addEventListener("pointerdown", bajar);
  lienzo.addEventListener("pointermove", mover);
  lienzo.addEventListener("pointerup", soltar);
  lienzo.addEventListener("pointercancel", soltar);

  return {
    cargar,
    borrar: () => {
      recordar();
      ctx.clearRect(0, 0, lienzo.width, lienzo.height);
      try {
        localStorage.removeItem(clave());
      } catch {}
    },
    deshacer: () => {
      const anterior = historial.pop();
      if (!anterior) return;
      ctx.putImageData(anterior, 0, 0);
      guardar();
    },
    herramienta: (h) => {
      herramienta = h;
      lienzo.dataset.herramienta = h;
    },
    color: (c) => {
      color = c;
    },
    destruir: () => {
      lienzo.removeEventListener("pointerdown", bajar);
      lienzo.removeEventListener("pointermove", mover);
      lienzo.removeEventListener("pointerup", soltar);
      lienzo.removeEventListener("pointercancel", soltar);
      campo?.remove();
    },
  };
}
