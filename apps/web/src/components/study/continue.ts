type Gsap = typeof import("gsap").gsap;

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let gsapLoad: Promise<Gsap | undefined> | undefined;
const loadGsap = () =>
  (gsapLoad ??= import("gsap").then(
    (m) => m.gsap,
    () => undefined,
  ));

let busy = false;

function whenShown(el: HTMLElement, run: () => void, n = 0) {
  if (el.offsetHeight > 0 || n >= 40) run();
  else requestAnimationFrame(() => whenShown(el, run, n + 1));
}

function show(root: HTMLElement, detail: boolean) {
  const pill = root.querySelector<HTMLElement>("[data-compact]");
  const panel = root.querySelector<HTMLElement>("[data-detail]");
  root.dataset.mode = detail ? "detalle" : "compacto";
  if (pill) pill.hidden = detail;
  if (panel) panel.hidden = !detail;
  (detail ? panel : pill)
    ?.querySelector<HTMLElement>("[data-continue-toggle]")
    ?.focus();
}

async function expand(root: HTMLElement) {
  const pill = root.querySelector<HTMLElement>("[data-compact]");
  const panel = root.querySelector<HTMLElement>("[data-detail]");
  if (!pill || !panel) return;
  const gsap = still() ? undefined : await loadGsap();
  if (!gsap) return show(root, true);
  if (busy) return;
  busy = true;
  const r0 = pill.getBoundingClientRect();
  const btn = pill.querySelector<HTMLElement>("[data-continue-toggle]");
  gsap.killTweensOf(btn);
  gsap.set(root, { height: r0.height });
  gsap
    .timeline({ defaults: { ease: "power3.out" } })
    .to(btn, {
      scale: 0.82,
      x: 0,
      rotate: 0,
      duration: 0.12,
      ease: "power2.in",
    })
    .to(btn, { scale: 1, duration: 0.35 })
    .to(
      btn?.querySelector("svg") ?? [],
      { rotate: 180, y: 0, duration: 0.45, ease: "power3.inOut" },
      0.05,
    )
    .fromTo(
      pill.querySelector(".onda"),
      { scale: 1, opacity: 0.9 },
      { scale: 26, opacity: 0, duration: 0.8, ease: "power2.out" },
      0.1,
    )
    .fromTo(
      pill.querySelector(".brillo"),
      { xPercent: 0, x: "-60%", opacity: 1 },
      { x: "60%", duration: 0.55, ease: "power2.inOut" },
      0.12,
    )
    .to(
      pill.querySelectorAll(".ficha, .pill-text, .advance, .go"),
      {
        opacity: 0,
        y: -8,
        filter: "blur(4px)",
        stagger: 0.035,
        duration: 0.22,
        ease: "power2.in",
      },
      0.18,
    )
    .add(() => {
      show(root, true);
      gsap.set(pill.querySelectorAll(".ficha, .pill-text, .advance, .go"), {
        clearProps: "all",
      });
      gsap.set(btn?.querySelector("svg") ?? [], { clearProps: "transform" });
      whenShown(panel, () => {
        const b = panel.getBoundingClientRect();
        const inset = (
          t: number,
          r: number,
          bo: number,
          l: number,
          rad: number,
        ) => `inset(${t}px ${r}px ${bo}px ${l}px round ${rad}px)`;
        const from = inset(
          Math.max(0, r0.top - b.top),
          Math.max(0, b.right - r0.right),
          Math.max(0, b.height - r0.height),
          Math.max(0, r0.left - b.left),
          r0.height / 2,
        );
        gsap
          .timeline({
            defaults: { ease: "expo.out" },
            onComplete: () => {
              gsap.set([root, panel], { clearProps: "height,clipPath" });
              busy = false;
            },
          })
          .to(root, { height: b.height, duration: 0.75 }, 0)
          .fromTo(
            panel,
            { clipPath: from },
            { clipPath: inset(0, 0, 0, 0, 16), duration: 0.75 },
            0,
          )
          .from(
            panel.querySelector("[data-continue-toggle] svg"),
            { rotate: -180, duration: 0.5, ease: "power3.out" },
            0,
          )
          .from(
            panel.querySelectorAll(
              "[data-stagger] > *, [data-slot='part-progress'] .row, .actions > *",
            ),
            {
              y: 14,
              opacity: 0,
              filter: "blur(6px)",
              stagger: 0.05,
              duration: 0.6,
            },
            0.12,
          )
          .from(
            panel.querySelectorAll(".progreso-hecho, .progreso-en-curso"),
            {
              scaleX: 0,
              transformOrigin: "left center",
              stagger: 0.04,
              duration: 0.4,
            },
            0.35,
          )
          .fromTo(
            panel.querySelector(".brillo"),
            { x: "-60%", opacity: 1 },
            { x: "60%", opacity: 1, duration: 0.9, ease: "power2.inOut" },
            0.3,
          )
          .set(panel.querySelector(".brillo"), { opacity: 0 });
      });
    });
}

async function collapse(root: HTMLElement) {
  const pill = root.querySelector<HTMLElement>("[data-compact]");
  const panel = root.querySelector<HTMLElement>("[data-detail]");
  if (!pill || !panel) return;
  const gsap = still() ? undefined : await loadGsap();
  if (!gsap) return show(root, false);
  if (busy) return;
  busy = true;
  const b = panel.getBoundingClientRect();
  const height = 68;
  gsap.set(root, { height: b.height });
  gsap
    .timeline({ defaults: { ease: "power3.inOut" } })
    .to(
      panel.querySelector("[data-continue-toggle] svg"),
      { rotate: 180, duration: 0.35 },
      0,
    )
    .to(
      panel.querySelectorAll(
        "[data-stagger] > *, [data-slot='part-progress'] .row, .actions > *",
      ),
      {
        y: -8,
        opacity: 0,
        filter: "blur(4px)",
        stagger: 0.025,
        duration: 0.2,
        ease: "power2.in",
      },
      0,
    )
    .to(
      panel,
      {
        clipPath: `inset(0px 0px ${b.height - height}px 0px round ${height / 2}px)`,
        duration: 0.5,
      },
      0.15,
    )
    .to(root, { height, duration: 0.5 }, 0.15)
    .add(() => {
      show(root, false);
      gsap.set(panel, { clearProps: "clipPath" });
      gsap.set(
        panel.querySelectorAll(
          "[data-stagger] > *, [data-slot='part-progress'] .row, .actions > *, [data-continue-toggle] svg",
        ),
        { clearProps: "all" },
      );
      whenShown(pill, () => {
        gsap
          .timeline({
            onComplete: () => {
              gsap.set(root, { clearProps: "height" });
              busy = false;
            },
          })
          .to(
            root,
            {
              height: pill.getBoundingClientRect().height,
              duration: 0.25,
              ease: "power2.out",
            },
            0,
          )
          .from(
            pill.querySelectorAll(
              ".ficha, .pill-text, .advance, .go, [data-continue-toggle]",
            ),
            {
              y: 8,
              opacity: 0,
              filter: "blur(4px)",
              stagger: 0.04,
              duration: 0.4,
              ease: "power3.out",
            },
            0,
          );
      });
    });
}

async function nudge(btn: HTMLElement) {
  if (busy || still()) return;
  const gsap = await loadGsap();
  if (!gsap) return;
  gsap.killTweensOf(btn);
  gsap.fromTo(
    btn,
    { x: 0, rotate: 0 },
    {
      keyframes: {
        x: [0, -2.5, 2.5, -2, 2, -1, 1, 0],
        rotate: [0, -8, 8, -6, 6, -3, 3, 0],
      },
      duration: 0.5,
      ease: "none",
    },
  );
  gsap.fromTo(
    btn.querySelector("svg"),
    { y: 0 },
    { y: 3, duration: 0.16, yoyo: true, repeat: 3, ease: "sine.inOut" },
  );
}

let started = false;

export function initContinue(): void {
  if (started) return;
  started = true;
  document.addEventListener("click", (event) => {
    const button = (event.target as Element).closest("[data-continue-toggle]");
    const root = button?.closest<HTMLElement>("[data-continue]");
    if (!root) return;
    void (root.dataset.mode === "detalle" ? collapse(root) : expand(root));
  });
  document.addEventListener("pointerover", (event) => {
    const btn = (event.target as Element).closest<HTMLElement>(
      "[data-compact] [data-continue-toggle]",
    );
    const from = event.relatedTarget as Node | null;
    if (btn && !btn.contains(from)) void nudge(btn);
  });
}
