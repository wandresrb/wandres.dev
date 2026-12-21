import { gsap } from "gsap";

interface Caja {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ANCLA = "subruta-";

function montar(root: HTMLElement) {
  root.dataset.listo = "";
  const svg = root.querySelector<SVGSVGElement>("[data-mapa]");
  if (!svg) return;
  const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duracion = reducir ? 0 : 0.9;
  const [x0, y0, w0, h0] = (svg.getAttribute("viewBox") ?? "0 0 1 1")
    .split(" ")
    .map(Number);
  const total: Caja = { x: x0 ?? 0, y: y0 ?? 0, w: w0 ?? 1, h: h0 ?? 1 };
  const camara: Caja = { ...total };
  const ramales = [...root.querySelectorAll<SVGGElement>("[data-ramal]")];
  const core = root.querySelector<SVGGElement>("[data-core]");
  const fichas = [...root.querySelectorAll<HTMLElement>("[data-ficha]")];
  const volver = root.querySelector<HTMLButtonElement>("[data-volver]");
  const pista = root.querySelector<HTMLElement>("[data-pista]");
  const etiquetas = [...root.querySelectorAll<SVGTextElement>(".etiqueta")];
  const estaciones = [...root.querySelectorAll<SVGGElement>(".estacion")];
  const marcarOrigen = (i?: string) => {
    for (const e of estaciones) {
      if (i !== undefined && e.dataset.indice === i)
        e.dataset.origenActivo = "";
      else delete e.dataset.origenActivo;
    }
  };

  const mover = (destino: Caja) =>
    gsap.to(camara, {
      ...destino,
      duration: duracion,
      ease: "power3.inOut",
      overwrite: true,
      onUpdate: () =>
        svg.setAttribute(
          "viewBox",
          `${camara.x} ${camara.y} ${camara.w} ${camara.h}`,
        ),
    });

  const conMargen = (b: DOMRect | SVGRect, m: number): Caja => {
    const proporcion = total.w / total.h;
    let w = b.width + m * 2;
    let h = b.height + m * 2;
    if (w / h > proporcion) h = w / proporcion;
    else w = h * proporcion;
    return {
      x: b.x + b.width / 2 - w / 2,
      y: b.y + b.height / 2 - h / 2,
      w,
      h,
    };
  };

  const ficha = (id?: string) => {
    for (const f of fichas) f.hidden = f.dataset.ficha !== id;
    const visible = fichas.find((f) => !f.hidden);
    if (visible && !reducir)
      gsap.fromTo(
        visible,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out", delay: 0.25 },
      );
  };

  const nivel = (n: "red" | "core" | "rama") => {
    root.dataset.nivel = n;
    if (volver) volver.hidden = n === "red";
    if (pista) pista.hidden = n !== "red";
  };

  const red = () => {
    nivel("red");
    for (const r of ramales) delete r.dataset.activo;
    marcarOrigen();
    gsap.to(ramales, {
      autoAlpha: 1,
      duration: duracion * 0.5,
      stagger: reducir ? 0 : 0.02,
    });
    gsap.to(etiquetas, { autoAlpha: 0, duration: duracion * 0.3 });
    ficha(undefined);
    mover(total);
  };

  const abrirCore = () => {
    nivel("core");
    marcarOrigen();
    gsap.to(ramales, { autoAlpha: 0, duration: duracion * 0.35 });
    gsap.fromTo(
      etiquetas,
      { autoAlpha: 0, y: 6 },
      {
        autoAlpha: 1,
        y: 0,
        duration: duracion * 0.5,
        stagger: reducir ? 0 : 0.04,
        delay: duracion * 0.4,
      },
    );
    if (core) mover(conMargen(core.getBBox(), 48));
    ficha("core");
  };

  const abrirRamal = (id: string) => {
    const ramal = ramales.find((r) => r.dataset.ramal === id);
    if (!ramal) return;
    nivel("rama");
    for (const r of ramales) {
      if (r === ramal) r.dataset.activo = "";
      else delete r.dataset.activo;
    }
    gsap.to(
      ramales.filter((r) => r !== ramal),
      { autoAlpha: 0, duration: duracion * 0.35 },
    );
    gsap.to(ramal, { autoAlpha: 1, duration: duracion * 0.35 });
    gsap.to(etiquetas, { autoAlpha: 0, duration: duracion * 0.3 });
    marcarOrigen(ramal.dataset.origen);
    mover(conMargen(ramal.getBBox(), 64));
    ficha(id);
  };

  const abrir = (id: string) => {
    if (id === "core") {
      if (root.dataset.nivel === "core") red();
      else abrirCore();
    } else abrirRamal(id);
  };

  for (const r of ramales) {
    const id = r.dataset.ramal ?? "";
    r.addEventListener("click", (e) => {
      e.stopPropagation();
      abrir(id);
    });
    r.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrir(id);
      }
    });
  }
  core?.addEventListener("click", (e) => {
    e.stopPropagation();
    abrir("core");
  });
  core?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      abrir("core");
    }
  });
  svg.addEventListener("click", (e) => {
    if ((e.target as Element).closest("[data-ramal], [data-core]")) return;
    red();
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.dataset.nivel !== "red") red();
  });
  volver?.addEventListener("click", red);

  for (const b of root.querySelectorAll<HTMLButtonElement>("[data-abrir]"))
    b.addEventListener("click", () => abrir(b.dataset.abrir ?? ""));

  for (const b of root.querySelectorAll<HTMLButtonElement>(
    "[data-vista-boton]",
  ))
    b.addEventListener("click", () => {
      const vista = b.dataset.vistaBoton ?? "metro";
      root.dataset.vista = vista;
      for (const o of root.querySelectorAll<HTMLButtonElement>(
        "[data-vista-boton]",
      ))
        o.setAttribute("aria-pressed", String(o === b));
      red();
    });

  gsap.set(etiquetas, { autoAlpha: 0 });
  const entrada = reducir ? undefined : construirEntrada();
  function construirEntrada() {
    const tl = gsap.timeline({ paused: true });
    const dibujo = (p: SVGGeometryElement) => {
      const largo = p.getTotalLength();
      return { strokeDasharray: `${largo}`, strokeDashoffset: largo };
    };
    const trazar = (
      p: SVGGeometryElement,
      duracionTrazo: number,
      ease: string,
    ) =>
      ({
        strokeDashoffset: 0,
        duration: duracionTrazo,
        ease,
        clearProps: "strokeDasharray,strokeDashoffset",
      }) as gsap.TweenVars;
    const x0 = Number(svg?.dataset.x0);
    const xfin = Number(svg?.dataset.xfin);
    const tCore = 1.1;
    const llegada = (x: number) =>
      (tCore * Math.max(x - x0, 0)) / Math.max(xfin - x0, 1);
    const viaCore = core?.querySelector<SVGPathElement>(".via-core");
    if (viaCore)
      tl.fromTo(viaCore, dibujo(viaCore), trazar(viaCore, tCore, "none"), 0);
    const avance = core?.querySelector<SVGPathElement>(".avance");
    if (avance && avance.getTotalLength() > 0)
      tl.fromTo(
        avance,
        dibujo(avance),
        trazar(avance, llegada(Number(svg?.dataset.hasta)), "none"),
        0,
      );
    tl.from(
      core?.querySelectorAll(".tope-core, .rotulo") ?? [],
      { autoAlpha: 0, duration: 0.3, clearProps: "opacity,visibility" },
      0,
    );
    for (const t of root.querySelectorAll<SVGRectElement>(".transbordo")) {
      const caja = t.getBBox();
      tl.from(
        t,
        {
          scale: 0,
          transformOrigin: "50% 50%",
          duration: 0.35,
          ease: "back.out(2.5)",
          clearProps: "transform",
        },
        llegada(caja.x + caja.width / 2),
      );
    }
    const vistos = new Map<string, number>();
    for (const r of ramales) {
      const o = r.dataset.origen ?? "0";
      const j = vistos.get(o) ?? 0;
      vistos.set(o, j + 1);
      const circulo = estaciones[Number(o)]?.querySelector("circle");
      const inicio = llegada(circulo?.cx.baseVal.value ?? x0) + 0.15 + j * 0.07;
      for (const p of r.querySelectorAll<SVGPathElement>(".via, .hueco"))
        tl.fromTo(p, dibujo(p), trazar(p, 0.9, "power2.out"), inicio);
      tl.from(
        r.querySelectorAll(".tope, .rotulo-r"),
        { autoAlpha: 0, duration: 0.3, clearProps: "opacity,visibility" },
        inicio + 0.75,
      );
    }
    return tl;
  }

  const desdeAncla = () => {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (!hash.startsWith(ANCLA)) return;
    entrada?.progress(1);
    abrir(hash.slice(ANCLA.length));
  };
  desdeAncla();
  addEventListener("hashchange", desdeAncla);

  const observador = new IntersectionObserver((entradas) => {
    if (!entradas.some((e) => e.isIntersecting)) return;
    observador.disconnect();
    entrada?.play();
    import("./metro-luz")
      .then((m) => m.encender(root))
      .catch(() => root.querySelector("[data-luz]")?.remove());
  });
  observador.observe(svg);
}

export function iniciarMetros() {
  const buscar = () => {
    for (const root of document.querySelectorAll<HTMLElement>(
      "[data-metro]:not([data-listo])",
    ))
      montar(root);
  };
  buscar();
  new MutationObserver(buscar).observe(document.body, {
    childList: true,
    subtree: true,
  });
}
