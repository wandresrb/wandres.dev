/** @jsxImportSource @solidjs/web */
import { createUniqueId, onSettled } from "solid-js";
import { reducido } from "./escenas/comun";

export default function Sello(props: { bien: boolean }) {
  const id = createUniqueId();
  let trazo: SVGPathElement | undefined;
  let aro: SVGCircleElement | undefined;
  let ruido: SVGFEDisplacementMapElement | undefined;

  onSettled(() => {
    if (reducido() || !trazo || !aro || !ruido) return;
    const largo = trazo.getTotalLength();
    void import("gsap").then(({ gsap }) => {
      gsap
        .timeline()
        .fromTo(
          trazo!,
          { attr: { "stroke-dasharray": largo, "stroke-dashoffset": largo } },
          {
            attr: { "stroke-dashoffset": 0 },
            duration: 0.35,
            ease: "power2.out",
          },
          0.08,
        )
        .fromTo(
          aro!,
          { attr: { r: 10 }, opacity: 0.9 },
          { attr: { r: 26 }, opacity: 0, duration: 0.6, ease: "power3.out" },
          0,
        )
        .fromTo(
          ruido!,
          { attr: { scale: 2 } },
          { attr: { scale: 14 }, duration: 0.6, ease: "power2.out" },
          0,
        );
    });
  });

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 56 56"
      class={[
        "size-10 shrink-0 overflow-visible",
        props.bien ? "text-gold" : "text-destructive",
      ]}
    >
      <defs>
        <filter id={id} x="-40%" y="-40%" width="180%" height="180%">
          <feTurbulence baseFrequency="0.09" numOctaves="2" seed="7" />
          <feDisplacementMap
            ref={ruido}
            in="SourceGraphic"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
      <circle
        ref={aro}
        cx="28"
        cy="28"
        r="26"
        opacity="0"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        filter={`url(#${id})`}
      />
      <circle
        cx="28"
        cy="28"
        r="17"
        fill="currentColor"
        fill-opacity="0.14"
        stroke="currentColor"
        stroke-opacity="0.5"
        stroke-width="1.5"
      />
      <path
        ref={trazo}
        d={props.bien ? "M20 29l6 6 11-13" : "M21 21l14 14M35 21L21 35"}
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );
}
