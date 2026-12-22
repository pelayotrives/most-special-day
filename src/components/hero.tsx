import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { MOTION_OK, whileHeld } from "@/lib/scroll";
import Thanks from "../utils/thanks-strokes.json";
import AudioButton from "./audio";
import Panel from "./panel";

// GSAP redondea strokeDashoffset a enteros: con pathLength 1 el trazo saldría de golpe
const PEN_STEPS = 10000;

const Hero = () => {
  const figure = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(figure);

    mm.add(MOTION_OK, () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: whileHeld("inicio"),
      });
      tl.fromTo("img", { filter: "grayscale(0)" }, { filter: "grayscale(1)", duration: 4 }, 0);
      tl.fromTo(".shade", { opacity: 0 }, { opacity: 1, duration: 3 }, 0);

      // Cada trazo dura lo que mide, para que la mano escriba a velocidad constante
      let at = 1;
      gsap.utils.toArray<SVGPathElement>("path").forEach((path, i) => {
        const duration = Thanks.strokes[i].length / 5000;
        tl.set(path, { opacity: 1 }, at);
        tl.fromTo(path, { strokeDashoffset: PEN_STEPS }, { strokeDashoffset: 0, duration }, at);
        at += duration;
      });
      tl.to({}, { duration: 1 });
    });

    return () => mm.revert();
  }, []);

  return (
    <Panel
      id="inicio"
      hold="h-[240svh]"
      className="flex flex-col bg-[linear-gradient(to_bottom,transparent_60%,hsl(var(--ochre))_60%)] py-10 lg:pb-14"
    >
      <div className="shell flex flex-1 flex-col gap-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h1 className="font-display text-5xl leading-none tracking-tight md:text-6xl lg:text-7xl lg:leading-none">
            Esther <span className="italic text-ochre-dark">&</span> Javier
          </h1>
          <div className="flex items-center gap-5">
            <p className="text-sm leading-6 md:text-right">
              12/07/2025
              <br />
              <span className="text-muted-foreground">La Braña, Asturias</span>
            </p>
            <AudioButton />
          </div>
        </div>
        <figure
          ref={figure}
          className="relative min-h-80 flex-1 overflow-hidden rounded-lg bg-muted"
        >
          <img
            src="/images/hero-1.jpg"
            width={1344}
            height={756}
            fetchPriority="high"
            alt="Esther y Javier sentados en una roca, con una guitarra"
            className="absolute inset-0 size-full object-cover object-[36%_20%] motion-reduce:grayscale"
          />
          <div className="shade absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent motion-safe:opacity-0" />
          <svg
            role="img"
            aria-label="¡Gracias por haberlo hecho posible!"
            viewBox={Thanks.viewBox}
            className="absolute inset-x-0 bottom-[6%] mx-auto w-11/12 max-w-3xl fill-none stroke-white stroke-[46] [stroke-linecap:round] [stroke-linejoin:round] md:stroke-[34]"
          >
            {Thanks.strokes.map(({ d }) => (
              <path
                key={d}
                d={d}
                pathLength={PEN_STEPS}
                strokeDasharray={PEN_STEPS}
                className="motion-safe:opacity-0"
              />
            ))}
          </svg>
        </figure>
      </div>
    </Panel>
  );
};

export default Hero;
