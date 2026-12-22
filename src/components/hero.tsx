import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { MOTION_OK, whileHeld } from "@/lib/scroll";
import Thanks from "../utils/thanks-strokes.json";
import AudioButton from "./audio";
import Panel from "./panel";
import PhotoTexture from "./photo-texture";
import Tour from "./tour";

// GSAP rounds strokeDashoffset to integers: with pathLength 1 the stroke would pop in at once
const PEN_STEPS = 10000;
const PRINT_SHADOW = "0 10px 30px rgb(0 0 0 / 0.35)";

const Hero = ({ onTourEnd }: { onTourEnd: () => void }) => {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(root);

    mm.add(MOTION_OK, () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: whileHeld("inicio"),
      });
      tl.fromTo(
        "figure img",
        { filter: "grayscale(0)" },
        { filter: "grayscale(1)", duration: 4 },
        0
      );
      tl.fromTo(".shade", { opacity: 0 }, { opacity: 1, duration: 3 }, 0);
      // The picture turns into an old print: white border, shadow and worn surface
      tl.to(".frame", { borderWidth: () => (window.innerWidth < 1024 ? 6 : 11), duration: 2.5 }, 0);
      tl.fromTo(
        "figure",
        { boxShadow: "0 0 0 rgb(0 0 0 / 0)" },
        { boxShadow: PRINT_SHADOW, duration: 2.5 },
        0
      );
      tl.to(".texture", { opacity: 0.8, duration: 3 }, 0.5);

      // Each stroke lasts as long as it measures, so the hand writes at a constant speed
      let at = 1;
      gsap.utils.toArray<SVGPathElement>("figure path").forEach((path, i) => {
        const duration = Thanks.strokes[i].length / 5000;
        tl.set(path, { opacity: 1 }, at);
        tl.fromTo(path, { strokeDashoffset: PEN_STEPS }, { strokeDashoffset: 0, duration }, at);
        at += duration;
      });

      // The date becomes “forever”
      tl.to(".eternity", { width: "auto", duration: 0.4 });
      tl.to(".eternity path", { strokeDashoffset: 0, duration: 1.2 });
      tl.to(".eternity svg", { scale: 1.25, duration: 0.4, ease: "power1.out" });
      tl.to(".eternity svg", { scale: 1, duration: 0.4, ease: "power1.in" });
      tl.to({}, { duration: 1 });
    });

    return () => mm.revert();
  }, []);

  return (
    <Panel
      id="inicio"
      hold="h-[270svh]"
      className="flex flex-col bg-[linear-gradient(to_bottom,transparent_60%,hsl(var(--ochre))_60%)] py-10 lg:pb-14"
    >
      <div ref={root} className="shell flex flex-1 flex-col gap-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="font-display text-5xl leading-none tracking-tight md:text-6xl lg:text-7xl lg:leading-none">
            Esther <span className="italic text-ochre-dark">&</span> Javier
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <p className="min-w-32 text-sm leading-6 lg:text-right">
              <span className="flex lg:justify-end">
                12/07/2025
                <span className="eternity flex items-center overflow-hidden text-ochre-dark motion-safe:w-0">
                  <span className="mx-1.5">–</span>
                  <svg
                    role="img"
                    aria-label="infinito"
                    viewBox="0 0 28 14"
                    className="mr-1 w-7 shrink-0 fill-none stroke-current stroke-2 [stroke-linecap:round]"
                  >
                    <path
                      d="M14 7C11 2.5 8.5 1.5 6 1.5a5.5 5.5 0 0 0 0 11C8.5 12.5 11 11.5 14 7C17 2.5 19.5 1.5 22 1.5a5.5 5.5 0 0 1 0 11C19.5 12.5 17 11.5 14 7"
                      pathLength={PEN_STEPS}
                      strokeDasharray={PEN_STEPS}
                      className="motion-safe:[stroke-dashoffset:10000]"
                    />
                  </svg>
                </span>
              </span>
              <span className="text-muted-foreground">La Braña, Asturias</span>
            </p>
            <div className="flex gap-3">
              <Tour onEnd={onTourEnd} />
              <AudioButton />
            </div>
          </div>
        </div>
        <figure className="relative min-h-80 flex-1 overflow-hidden rounded-lg bg-muted">
          <img
            src="/images/hero-1.jpg"
            width={1344}
            height={756}
            fetchPriority="high"
            alt="Esther y Javier sentados en una roca, con una guitarra"
            className="absolute inset-0 size-full object-cover object-[36%_20%] motion-reduce:grayscale"
          />
          <div className="shade absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent motion-safe:opacity-0" />
          <PhotoTexture className="texture opacity-80 motion-safe:opacity-0" />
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
          <div className="frame absolute inset-0 border-white motion-reduce:border-[6px] lg:motion-reduce:border-[11px]" />
        </figure>
      </div>
    </Panel>
  );
};

export default Hero;
