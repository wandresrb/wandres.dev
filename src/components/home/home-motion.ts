import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { cssTimeToSeconds } from "@lib/css-time";

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);

const MOTION = "(prefers-reduced-motion: no-preference)";
const HERO_ENTRANCE_MS = 1000;

const one = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector);
const all = <T extends Element = HTMLElement>(selector: string) =>
  Array.from(document.querySelectorAll<T>(selector));

function durations() {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: number) =>
    cssTimeToSeconds(style.getPropertyValue(`--duration-${name}`)) ?? fallback;
  return {
    enter: read("enter", 0.3),
    slow: read("slow", 0.45),
    scene: read("scene", 0.8),
    step: read("step", 1.4),
  };
}
type Durations = ReturnType<typeof durations>;

const headerHeight = () => one("header")?.offsetHeight ?? 56;

export function initHomeMotion() {
  const footer = measureFooter();
  const D = durations();
  const mm = gsap.matchMedia();

  mm.add(MOTION, () => {
    const live = heroLive(D);
    const intro = heroIntro(D).call(() => {
      ScrollTrigger.create({
        trigger: "[data-hero-section]",
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (self.isActive ? live.play() : live.pause()),
      });
    });
    if (performance.now() > HERO_ENTRANCE_MS) intro.progress(1);
    heroExit();
    routeReveal(D);
    closingGrow();
    readingProgress();
    pinnedScene();
  });

  return () => {
    mm.revert();
    footer.disconnect();
  };
}

function measureFooter() {
  const footer = one("[data-home-footer]");
  const closing = one("[data-closing]");
  const observer = new ResizeObserver(() => {
    if (!footer || !closing) return;
    closing.style.setProperty(
      "--home-footer-height",
      `${footer.offsetHeight}px`,
    );
  });
  if (footer) observer.observe(footer);
  return observer;
}

function heroIntro(D: Durations) {
  const intro = gsap.timeline({ defaults: { ease: "power2.out" } });
  intro
    .from(
      "[data-board-part] [data-state=done]",
      { scaleX: 0, stagger: 0.06, duration: D.slow },
      0.2,
    )
    .from(
      "[data-count]",
      { textContent: 0, snap: { textContent: 1 }, duration: D.step },
      0.1,
    );
  return intro;
}

function heroLive(D: Durations) {
  const parts = all("[data-board-part]");
  const segmentsOf = (part: HTMLElement) =>
    Array.from(part.querySelectorAll<HTMLElement>("[data-state]"));
  const countOf = (part: HTMLElement) =>
    part.querySelector<HTMLElement>("[data-board-count]");
  const days = all("[data-level]");
  const streak = one("[data-board-streak]");
  const review = one("[data-board-review]");
  const swap = (el: HTMLElement | null, text: string) => {
    if (!el) return;
    gsap
      .timeline()
      .to(el, {
        yPercent: -40,
        opacity: 0,
        duration: D.enter / 2,
        ease: "power2.in",
      })
      .add(() => {
        el.textContent = text;
      })
      .fromTo(
        el,
        { yPercent: 40, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: D.enter, ease: "power2.out" },
      );
  };
  const advance = (part: HTMLElement) => {
    const segments = segmentsOf(part);
    const i = segments.findIndex((s) => s.dataset.state !== "done");
    const segment = segments[i];
    if (!segment) return false;
    segment.dataset.state = "done";
    gsap.fromTo(
      segment,
      { scaleX: 0 },
      { scaleX: 1, duration: D.slow, ease: "power2.out" },
    );
    const next = segments[i + 1];
    if (next) next.dataset.state = "current";
    swap(countOf(part), `${i + 1}/${segments.length}`);
    return true;
  };
  const addDay = () => {
    const free = days.find((day) => day.dataset.level === "0");
    if (free) {
      free.dataset.level = "3";
      gsap.fromTo(
        free,
        { scale: 0.4 },
        { scale: 1, duration: D.enter, ease: "power2.out" },
      );
    }
    if (streak) swap(streak, String(Number(streak.textContent) + 1));
  };
  const answer = () => {
    const left = Number(review?.textContent);
    if (left > 1) swap(review, String(left - 1));
  };
  let beat = 0;
  const step = () => {
    const unfinished = parts.find((part) =>
      segmentsOf(part).some((s) => s.dataset.state !== "done"),
    );
    const turn = parts[beat % parts.length];
    if (unfinished && !(turn && advance(turn))) advance(unfinished);
    if (beat % 3 === 1) addDay();
    else answer();
    beat += 1;
  };

  const pulse = 2.6;
  const live = gsap.timeline({ paused: true });
  for (let k = 1; k <= 4; k += 1) live.call(step, [], pulse * k);
  return live;
}

function heroExit() {
  gsap
    .timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: "[data-hero-section]",
        start: "top top",
        end: "bottom top",
        scrub: 0.8,
      },
    })
    .to("[data-hero=leaf]", { y: -220 }, 0)
    .to("[data-hero=panel]", { y: (i) => [-90, -170, -130][i] ?? -120 }, 0);
}

const routeEntrances: gsap.core.Animation[] = [];
function finishRouteEntrances() {
  for (const animation of routeEntrances.splice(0)) animation.progress(1);
}

function routeReveal(D: Durations) {
  routeEntrances.length = 0;
  const title = one("[data-scene-split]");
  if (title) {
    SplitText.create(title, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit: (self) => {
        const lines = gsap.from(self.lines, {
          yPercent: 105,
          stagger: 0.1,
          duration: D.scene,
          ease: "power3.out",
          scrollTrigger: { trigger: title, start: "top 98%", once: true },
        });
        routeEntrances.push(lines);
        return lines;
      },
    });
    const intro = gsap.from("[data-scene-intro] > :not(h2)", {
      opacity: 0,
      y: 12,
      stagger: 0.1,
      duration: D.slow,
      ease: "power2.out",
      scrollTrigger: { trigger: title, start: "top 95%", once: true },
    });
    routeEntrances.push(intro);
  }

  const journey = one("[data-scene-journey]");
  if (!journey) return;
  const within = (selector: string) =>
    Array.from(journey.querySelectorAll<HTMLElement>(selector));
  const walk = gsap.timeline({
    defaults: { ease: "power2.out", duration: D.slow },
    scrollTrigger: { trigger: journey, start: "top 92%", once: true },
  });
  routeEntrances.push(walk);
  walk
    .from(within(".journey-head"), { opacity: 0 })
    .from(within(".journey-head > *"), { y: 10, stagger: 0.06 }, "<")
    .from(within(".bar i"), { scaleX: 0, duration: D.scene }, "-=0.1")
    .from(within(".card"), { opacity: 0, stagger: 0.12 }, "-=0.5")
    .from(within(".card > *"), { x: -8, stagger: 0.02 }, "<")
    .from(within(".node"), { scale: 0.6, opacity: 0, stagger: 0.12 }, "<")
    .from(
      within(".segment"),
      { scaleY: 0, stagger: 0.22, duration: D.scene, ease: "power2.inOut" },
      "-=0.3",
    )
    .from(
      within(".mini-parts [data-on]"),
      { scaleX: 0, stagger: 0.12 },
      "-=0.4",
    )
    .from(within(".next"), { y: 8, opacity: 0 }, "-=0.1")
    .fromTo(
      within("[data-state=next] .node"),
      {
        boxShadow:
          "0 0 0 0px color-mix(in oklab, var(--gold) 45%, transparent)",
      },
      {
        boxShadow: "0 0 0 8px color-mix(in oklab, var(--gold) 0%, transparent)",
        duration: D.scene,
        repeat: 1,
      },
      "<",
    );
}

function testRun(D: Durations, timeline: gsap.core.Timeline) {
  const path = one<SVGPathElement>("[data-scene-path]");
  const token = one<SVGRectElement>("[data-scene-token]");
  if (!path || !token) return timeline;
  return timeline
    .fromTo(
      "[data-scene-line]",
      { opacity: 0 },
      { opacity: 1, stagger: 0.14, duration: 0.15, ease: "none" },
    )
    .fromTo(
      "[data-scene-link-text]",
      { opacity: 0 },
      { opacity: 1, duration: 0.3 },
      "-=0.2",
    )
    .fromTo(
      path,
      { drawSVG: "100% 100%" },
      { drawSVG: "0% 100%", duration: D.scene, ease: "power2.inOut" },
      "<",
    )
    .fromTo(token, { opacity: 0 }, { opacity: 1, duration: 0.05 })
    .to(token, {
      duration: D.step,
      ease: "power2.inOut",
      motionPath: {
        path,
        align: path,
        alignOrigin: [0.5, 0.5],
        start: 1,
        end: 0,
      },
    })
    .fromTo(
      "[data-scene-result]",
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: D.slow, ease: "power2.out" },
    );
}

function pinnedScene() {
  const scene = one("[data-scene]");
  const stage = one("[data-scene-stage]");
  const lesson = one("[data-scene-lesson]");
  const places = one("[data-scene-places]");
  const web = one("[data-scene-web]");
  const card = one("[data-scene-card=current]");
  if (!scene || !stage || !lesson || !places || !web || !card) return;

  scene.dataset.pinned = "";
  const box = (el: HTMLElement) => {
    let x = 0;
    let y = 0;
    let node: HTMLElement | null = el;
    while (node && node !== stage) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  const natural = box(lesson);
  const radius = getComputedStyle(lesson).borderRadius;
  const frame = (target?: HTMLElement) => {
    if (!target)
      return { x: 0, y: 0, clipPath: `inset(0px 0px 0px 0px round ${radius})` };
    const b = box(target);
    return {
      x: b.x - natural.x,
      y: b.y - natural.y,
      clipPath: `inset(0px ${natural.w - b.w}px ${natural.h - b.h}px 0px round ${radius})`,
    };
  };

  const REST = 0.5;
  const MOVE = 1.2;
  const OPEN = REST;
  const TOPIC = OPEN + MOVE + 0.2;
  const LEAVE = TOPIC + REST + 0.1;
  const PLACES = LEAVE + MOVE + 0.2;
  const move = { duration: MOVE, ease: "power2.inOut" };

  const result = testRun(
    durations(),
    gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } }),
  );
  let played = false;
  const steps = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: scene,
      start: () => `top top+=${headerHeight()}`,
      end: "+=380%",
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      snap: {
        snapTo: (value) => {
          const marks = Object.values(steps.labels)
            .map((t) => t / steps.duration())
            .sort((a, b) => a - b);
          for (let k = 0; k < marks.length - 1; k += 1) {
            const a = marks[k]!;
            const b = marks[k + 1]!;
            if (value < a || value > b) continue;
            const f = (value - a) / (b - a);
            if (f < 0.1) return a;
            if (f > 0.9) return b;
            return value;
          }
          return value;
        },
        inertia: false,
        duration: { min: 0.35, max: 0.8 },
        delay: 0.15,
        ease: "power2.inOut",
      },
      onUpdate: (self) => {
        if (self.progress > 0) finishRouteEntrances();
        const t = self.progress * steps.duration();
        if (t >= PLACES - 0.05 && !played) {
          played = true;
          result.timeScale(1).play();
        } else if (t < PLACES - 0.5 && played) {
          played = false;
          result.timeScale(2.5).reverse();
        }
      },
    },
  });

  steps
    .addLabel("route", 0)
    .fromTo(
      lesson,
      { ...frame(card), immediateRender: true },
      { ...frame(), ...move, immediateRender: true },
      OPEN,
    )
    .fromTo(
      lesson,
      { opacity: 0 },
      { opacity: 1, duration: 0.15, immediateRender: true },
      OPEN,
    )
    .to(
      "[data-scene-journey] [data-state=current]",
      { opacity: 0, duration: 0.15 },
      OPEN + 0.05,
    )
    .to(
      "[data-scene-journey] .journey-head, [data-scene-journey] .topic:not([data-state=current])",
      { opacity: 0, duration: 0.45 },
      OPEN + 0.05,
    )
    .to(
      "[data-scene-intro] > *",
      { opacity: 0, y: -16, stagger: 0.04, duration: 0.45 },
      OPEN,
    )
    .fromTo(
      "[data-scene-a]",
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
      OPEN + 0.3,
    )
    .fromTo(
      "[data-scene-lesson] .lesson-parts li, [data-scene-lesson] [data-lesson-enter]",
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, stagger: 0.05, duration: 0.4, ease: "power2.out" },
      OPEN + 0.6,
    )
    .fromTo(
      "[data-scene-free]",
      { scale: 0.4, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        stagger: 0.06,
        duration: 0.3,
        ease: "power2.out",
      },
      OPEN + 0.9,
    )
    .addLabel("topic", TOPIC)
    .to(
      "[data-scene-a]",
      { opacity: 0, y: -20, duration: 0.5, ease: "power2.in" },
      LEAVE,
    )
    .fromTo(
      "[data-scene-b]",
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
      LEAVE + 0.3,
    )
    .to(lesson, { ...frame(web), ...move }, LEAVE)
    .to(
      "[data-scene-lesson] .lesson",
      { opacity: 0, duration: 0.4 },
      LEAVE + 0.1,
    )
    .fromTo(
      "[data-scene-mac]",
      { opacity: 0, x: 80 },
      { opacity: 1, x: 0, ...move },
      LEAVE + 0.1,
    )
    .fromTo(
      "[data-scene-place-head]",
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, stagger: 0.1, duration: 0.5, ease: "power2.out" },
      LEAVE + 0.5,
    )
    .fromTo(web, { opacity: 0 }, { opacity: 1, duration: 0.25 }, LEAVE + 0.9)
    .to(lesson, { opacity: 0, duration: 0.25 }, LEAVE + 0.95)
    .addLabel("places", PLACES)
    .to({}, { duration: REST }, PLACES)
    .addLabel("end");

  return () => {
    delete scene.dataset.pinned;
  };
}

function closingGrow() {
  gsap.fromTo(
    "[data-closing-grid]",
    { scale: 0.97 },
    {
      scale: 1,
      ease: "none",
      scrollTrigger: {
        trigger: "[data-closing]",
        start: "top bottom",
        end: () => `top top+=${headerHeight()}`,
        scrub: true,
      },
    },
  );
}

function readingProgress() {
  const bar = one("[data-reading-bar]");
  const label = one("[data-reading-label]");
  if (!bar) return;
  const toScale = gsap.quickTo(bar, "scaleX", {
    duration: 0.5,
    ease: "power2.out",
  });
  const paint = (progress: number) => {
    toScale(progress);
    if (label) label.textContent = `${Math.round(progress * 100)} %`;
  };
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => paint(self.progress),
  });
  paint(0);
}
