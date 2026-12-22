import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION_OK } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

// Same width at which Section puts the title beside the content
const WIDE = "(min-width: 1024px)";
// GSAP rounds strokeDashoffset to integers, hence the large length
const STEPS = 10000;

type Stroke = { d: string; w: number; o: number };

/** Charcoal drawing of what the section `id` is about, sketched stroke by stroke on arrival. */
const Sketch = ({ id }: { id: string }) => {
  const root = useRef<SVGSVGElement>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);

  // Narrow screens do not show the drawings, so they do not download them either
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(WIDE, () => {
      import("../utils/sketches.json")
        .then(({ default: sketches }) => setStrokes(sketches[id as keyof typeof sketches] ?? []))
        .catch((error) => console.error("No se han podido cargar los bocetos:", error));
    });
    return () => mm.revert();
  }, [id]);

  useLayoutEffect(() => {
    if (!strokes.length) return;
    const mm = gsap.matchMedia(root);
    mm.add(`${WIDE} and ${MOTION_OK}`, () => {
      gsap.fromTo(
        "path",
        { strokeDasharray: STEPS, strokeDashoffset: STEPS },
        {
          strokeDashoffset: 0,
          duration: 0.5,
          ease: "power1.inOut",
          stagger: { amount: 2.4 },
          scrollTrigger: {
            trigger: document.getElementById(id),
            start: "top 55%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });
    return () => mm.revert();
  }, [id, strokes]);

  return (
    <svg
      ref={root}
      aria-hidden
      viewBox="0 0 240 260"
      className="mt-8 hidden w-full overflow-visible fill-none stroke-current opacity-85 lg:block"
    >
      {/* Shaky edges, then paper grain showing through the stroke */}
      <filter
        id={`charcoal-${id}`}
        x="-5%"
        y="-5%"
        width="110%"
        height="110%"
        colorInterpolationFilters="sRGB"
      >
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" result="wobble" />
        <feDisplacementMap
          in="SourceGraphic"
          in2="wobble"
          scale="6"
          xChannelSelector="R"
          yChannelSelector="G"
          result="line"
        />
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" result="paper" />
        <feDisplacementMap
          in="line"
          in2="paper"
          scale="2.6"
          xChannelSelector="G"
          yChannelSelector="R"
          result="rough"
        />
        <feColorMatrix
          in="paper"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5.5 0 0 0 -2.05"
          result="grain"
        />
        <feComposite in="rough" in2="grain" operator="in" />
      </filter>
      <g filter={`url(#charcoal-${id})`}>
        {strokes.map(({ d, w, o }, i) => (
          <path key={i} d={d} strokeWidth={w} opacity={o} pathLength={STEPS} />
        ))}
      </g>
    </svg>
  );
};

export default Sketch;
