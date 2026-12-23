import { useLayoutEffect, useRef } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { gsap } from "gsap";
import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogX, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { throwConfetti } from "@/lib/confetti";
import { MOTION_OK } from "@/lib/scroll";
import Farewell from "../utils/farewell-strokes.json";
import Handwriting, { PEN_STEPS } from "./handwriting";
import ShootingStars from "./shooting-stars";
import Watercolor, { type Paint } from "./watercolor";

// The card is --w wide and the envelope 70% of it, both centred with the proportions of the PDF
const CARD = "absolute inset-0 m-auto h-[calc(var(--w)*0.696)] w-[--w]";
const ENVELOPE = "envelope absolute inset-0 m-auto h-[calc(var(--w)*0.487)] w-[calc(var(--w)*0.7)]";

const FLAP = "M0.6 0H99.4L55 39.5Q50 43.5 45 39.5Z";
// Uneven rim, as left by the wax when the stamp presses it
const WAX =
  "M93.8 41.6Q97.2 50.0 93.9 58.4Q90.5 66.8 86.6 74.8Q82.8 82.8 74.5 86.1Q66.3 89.4 58.2 92.5Q50.0 95.6 40.8 95.0Q31.6 94.5 25.1 87.9Q18.7 81.3 14.5 73.9Q10.2 66.5 6.7 58.2Q3.2 50.0 5.7 41.3Q8.1 32.7 14.1 26.3Q20.0 20.0 25.9 13.1Q31.9 6.2 40.9 5.2Q50.0 4.1 58.3 7.0Q66.6 9.9 75.2 13.1Q83.8 16.2 87.1 24.7Q90.3 33.3 93.8 41.6Z";

/** Shared by the whole scene: paper grain, wax relief, the shading of the folds and wet ink. */
const Materials = () => (
  <svg aria-hidden className="absolute size-0">
    <pattern id="paper" width="26" height="26" patternUnits="userSpaceOnUse">
      <image href="/images/paper.webp" width="26" height="26" />
    </pattern>
    <filter id="ink" x="-5%" y="-10%" width="110%" height="120%" colorInterpolationFilters="sRGB">
      {/* The fibres of the paper pull the edge of each stroke */}
      <feTurbulence type="fractalNoise" baseFrequency="0.14" numOctaves="2" result="fibres" />
      <feDisplacementMap
        in="SourceGraphic"
        in2="fibres"
        scale="1.5"
        xChannelSelector="R"
        yChannelSelector="G"
        result="stroke"
      />
      {/* Paler inside than at the rim, where the ink dries last */}
      <feGaussianBlur in="stroke" stdDeviation="1.6" result="inside" />
      <feComposite
        in="stroke"
        in2="inside"
        operator="arithmetic"
        k2="1.12"
        k3="-0.3"
        result="rim"
      />
      {/* The nib runs dry and is loaded again */}
      <feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="2" seed="4" />
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 -0.32" result="load" />
      <feComposite in="rim" in2="load" operator="in" result="uneven" />
      <feComponentTransfer in="rim" result="base">
        <feFuncA type="linear" slope="0.72" />
      </feComponentTransfer>
      {/* What the paper soaks up around the stroke */}
      <feGaussianBlur in="stroke" stdDeviation="2.4" result="soaked" />
      <feComponentTransfer in="soaked" result="halo">
        <feFuncA type="linear" slope="0.2" />
      </feComponentTransfer>
      <feMerge>
        <feMergeNode in="halo" />
        <feMergeNode in="base" />
        <feMergeNode in="uneven" />
      </feMerge>
    </filter>
    <filter id="wax" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="relief" />
      <feSpecularLighting
        in="relief"
        surfaceScale="5"
        specularConstant="0.7"
        specularExponent="18"
        lightingColor="#ffffff"
        result="shine"
      >
        <feDistantLight azimuth="235" elevation="42" />
      </feSpecularLighting>
      <feComposite in="shine" in2="SourceAlpha" operator="in" result="shine" />
      <feComposite in="SourceGraphic" in2="shine" operator="arithmetic" k2="1" k3="0.7" />
    </filter>
    <linearGradient id="fold-down" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
      <stop offset="0.12" stopColor="#fff" stopOpacity="0" />
      <stop offset="1" stopColor="#4a3208" stopOpacity="0.22" />
    </linearGradient>
    <linearGradient id="fold-up" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stopColor="#4a3208" stopOpacity="0.3" />
      <stop offset="1" stopColor="#fff" stopOpacity="0.15" />
    </linearGradient>
    <linearGradient id="fold-side" x2="1" y2="0">
      <stop offset="0" stopColor="#4a3208" stopOpacity="0.12" />
      <stop offset="0.5" stopColor="#4a3208" stopOpacity="0.3" />
      <stop offset="1" stopColor="#4a3208" stopOpacity="0.2" />
    </linearGradient>
    <linearGradient id="depth" x2="0" y2="1">
      <stop offset="0" stopColor="#000" stopOpacity="0.15" />
      <stop offset="0.6" stopColor="#000" stopOpacity="0.65" />
    </linearGradient>
  </svg>
);

/** One sheet of paper: its colour with grain, and the light it gets on top. */
const Sheet = ({ d, shade, className }: { d: string; shade: string; className: string }) => (
  <g>
    <path d={d} className={className} />
    <path d={d} fill="url(#paper)" />
    <path d={d} fill={`url(#${shade})`} />
  </g>
);

const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

type Leave = ((close: () => void) => void) | null;

/** `leave` receives how to go from the painting back to the top of the page, once there is a painting. */
const Scene = ({ leave }: { leave: React.RefObject<Leave> }) => {
  const root = useRef<HTMLDivElement>(null);
  const paint = useRef<Paint>(null);
  const farewell = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root);
    const painting = paint.current!;
    mm.add({ motion: MOTION_OK, still: "(prefers-reduced-motion: reduce)" }, (context) => {
      // Small enough to fit in the envelope until it comes out
      gsap.set(".card", { scale: 0.64 });
      // Moves are percentages of each piece, so they survive a resize
      const tl = gsap
        .timeline({ defaults: { ease: "power2.inOut" } })
        // Two black halves close, as in the intro
        .from(".half", { yPercent: (i) => (i ? 101 : -101), duration: 0.8, ease: "power4.inOut" })
        .from(".scene", { autoAlpha: 0, duration: 0.6 })
        .from(".envelope, .card", { y: 60, duration: 0.9, ease: "power3.out" }, "<")
        .addLabel("sealed")
        .fromTo(
          ".flap",
          { rotationX: 0, transformPerspective: 900 },
          { rotationX: 180, duration: 1 },
          "+=0.5"
        )
        // Halfway through, the flap is edge-on and starts to show its lining
        .set(".outside", { autoAlpha: 0 }, "<0.5")
        .set(".lining", { autoAlpha: 1 }, "<")
        .set(".flap", { zIndex: 1 }, ">0.5")
        .to(".card", { yPercent: -70, duration: 1.1 })
        .set(".card", { zIndex: 5 })
        .to(".card", { scale: 1, yPercent: -24, duration: 1.1 })
        .to(".envelope", { yPercent: 99, duration: 1.1 }, "<")
        .from(".download", { autoAlpha: 0, y: 20, duration: 0.5, ease: "power2.out" });

      if (context.conditions!.still) {
        tl.progress(1);
        farewell.current = () => {
          gsap.set(".mail, .download", { autoAlpha: 0 });
          gsap.set(".thanks", { autoAlpha: 1 });
          painting(1);
          leave.current = (close) => {
            toTop();
            close();
          };
        };
        return () => {
          gsap.set(".mail, .download, .thanks", { clearProps: "all" });
          painting(0);
        };
      }

      const float = gsap.to(".card", {
        delay: tl.duration(),
        yPercent: -27,
        rotation: 0.6,
        duration: 2.6,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });

      // The card goes back in by rewinding the opening; then the envelope melts into the words
      farewell.current = () =>
        context.add(() => {
          float.kill();
          const wash = { t: 0, leaving: 0 };
          // Each stroke lasts as long as it measures, so the hand writes at a constant speed
          const write = () => {
            const writing = gsap.timeline({ defaults: { ease: "none" } });
            const lengths = Object.values(Farewell).flatMap(({ glyphs }) =>
              glyphs.flatMap(({ pens }) => pens.map(({ length }) => length))
            );
            gsap.utils.toArray<SVGPathElement>(".pen", root.current).forEach((pen, i) => {
              writing
                .set(pen, { opacity: 1 })
                .to(pen, { strokeDashoffset: 0, duration: lengths[i] / 7500 });
            });
            return writing;
          };
          const offset = (axis: "x" | "y") => {
            const words = root.current!.querySelector(".words")!.getBoundingClientRect();
            return axis === "x"
              ? words.x + (words.width - window.innerWidth) / 2
              : words.y + (words.height - window.innerHeight) / 2;
          };
          const painted = gsap
            .timeline()
            .to(".card", { yPercent: -24, rotation: 0, duration: 0.3 })
            .add(tl.tweenTo("sealed", { duration: 3.2, ease: "power1.inOut" }))
            .addLabel("melt")
            .to(".mail", {
              scale: 0.4,
              // Towards the words it turns into
              x: () => offset("x"),
              y: () => offset("y"),
              filter: "blur(24px)",
              autoAlpha: 0,
              duration: 0.9,
              ease: "power2.in",
            })
            .set(".thanks", { autoAlpha: 1 }, "melt")
            // The envelope blurs into the spot where the nib starts to write
            .set(".pen", { opacity: 0, strokeDashoffset: PEN_STEPS }, "melt")
            .add(write(), "melt+=0.8")
            .to(
              wash,
              { t: 1, duration: 9, ease: "none", onUpdate: () => painting(wash.t) },
              "melt+=0.2"
            );
          leave.current = (close) => {
            // Until the paper covers the night there is nothing to dissolve
            if (wash.t < 0.16) return close();
            painted.kill();
            toTop();
            context.add(() => {
              gsap.set(".night", { autoAlpha: 0 });
              gsap
                .timeline({ onComplete: close })
                .to(".thanks", { autoAlpha: 0, filter: "blur(16px)", duration: 1.1 })
                .to(
                  root.current!.parentElement!.querySelector(":scope > button"),
                  { autoAlpha: 0, duration: 0.5 },
                  0
                )
                .to(
                  wash,
                  {
                    leaving: 1,
                    duration: 4.4,
                    ease: "sine.inOut",
                    onUpdate: () => painting(wash.t, wash.leaving),
                  },
                  0
                );
            });
          };
        });
    });
    return () => {
      leave.current = null;
      mm.revert();
    };
  }, [leave]);

  const onDownload = () => {
    throwConfetti();
    farewell.current?.();
    farewell.current = null;
    // The button is about to disappear, so the focus goes back to the dialog
    root.current!.closest<HTMLElement>("[role=dialog]")!.focus();
  };

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden [--w:min(88vw,78dvh,60rem)]">
      <span className="half night absolute inset-x-0 top-0 h-[50.1%] bg-foreground" />
      <span className="half night absolute inset-x-0 bottom-0 h-[50.1%] bg-foreground" />
      <div className="scene absolute inset-0">
        <Materials />
        {/* Warm light around the envelope */}
        <div className="night absolute inset-0 bg-[radial-gradient(circle,hsl(var(--ochre)/0.18),transparent_60%)]" />
        <ShootingStars className="night z-0" />
        <Watercolor ref={paint}>
          <div
            role="status"
            className="thanks invisible flex flex-col items-center text-[#23263f] mix-blend-multiply"
          >
            <p className="sr-only">Gracias por haber sido parte de este momento, 12/07/2025</p>
            {/* One line on wide screens and two on tall ones */}
            <div
              aria-hidden
              className="words flex items-center [filter:url(#ink)] portrait:flex-col [&_svg]:h-[min(3.9vw,6.6dvh)] [&_svg]:overflow-visible portrait:[&_svg]:h-[min(11.5vw,6.5dvh)]"
            >
              <Handwriting writing={Farewell.start} />
              <Handwriting writing={Farewell.end} />
            </div>
            <Handwriting
              aria-hidden
              writing={Farewell.date}
              className="mt-[1dvh] h-[min(2.1vw,3.6dvh)] overflow-visible [filter:url(#ink)] portrait:h-[min(6vw,3.4dvh)]"
            />
          </div>
        </Watercolor>
        <div className="mail absolute inset-0">
          <svg
            aria-hidden
            viewBox="0 0 100 70"
            preserveAspectRatio="none"
            className={`${ENVELOPE} z-[1]`}
          >
            <Sheet d="M0 0H100V69Q100 70 99 70H1Q0 70 0 69Z" shade="depth" className="fill-ochre" />
          </svg>
          <img
            src="/images/invite.webp"
            alt="Invitación a la boda de Esther y Javier, el 12 de julio de 2025 en La Braña"
            className={`card ${CARD} z-[2] rounded-sm bg-white shadow-2xl`}
          />
          <svg
            aria-hidden
            viewBox="0 0 100 70"
            preserveAspectRatio="none"
            className={`${ENVELOPE} z-[3] overflow-visible drop-shadow-[0_-2px_5px_rgb(0_0_0/0.35)]`}
          >
            <Sheet d="M0 0 53 39 1 70Q0 70 0 69Z" shade="fold-side" className="fill-ochre-light" />
            <Sheet
              d="M100 0 47 39 99 70Q100 70 100 69Z"
              shade="fold-side"
              className="fill-ochre-light"
            />
            <g className="drop-shadow-[0_-0.5px_0.8px_rgb(50_30_0/0.55)]">
              <Sheet
                d="M0.4 69.6 45 35Q50 31 55 35L99.6 69.6Q99.4 70 99 70H1Q0.6 70 0.4 69.6Z"
                shade="fold-up"
                className="fill-ochre-light"
              />
            </g>
            {/* Thickness of the paper catching the light */}
            <path
              d="M0.4 69.6 45 35Q50 31 55 35L99.6 69.6"
              className="fill-none stroke-white/60 [stroke-width:0.18]"
            />
          </svg>
          <div aria-hidden className={`${ENVELOPE} flap z-[4] origin-top`}>
            <svg
              viewBox="0 0 100 70"
              preserveAspectRatio="none"
              className="lining invisible absolute inset-0 size-full overflow-visible"
            >
              <Sheet d={FLAP} shade="fold-up" className="fill-ochre-light" />
              <Sheet d="M5 0H95L54 36.5Q50 40 46 36.5Z" shade="fold-down" className="fill-ochre" />
            </svg>
            <div className="outside absolute inset-0">
              <svg
                viewBox="0 0 100 70"
                preserveAspectRatio="none"
                className="size-full overflow-visible drop-shadow-[0_3px_5px_rgb(50_30_0/0.5)]"
              >
                <Sheet d={FLAP} shade="fold-down" className="fill-ochre-light" />
                <path
                  d="M99.4 0 55 39.5Q50 43.5 45 39.5L0.6 0"
                  className="fill-none stroke-white/60 [stroke-width:0.18]"
                />
              </svg>
              <span className="absolute left-1/2 top-[56%] grid w-[15%] -translate-x-1/2 -translate-y-1/2 place-items-center drop-shadow-[0_3px_3px_rgb(40_25_0/0.55)]">
                <svg viewBox="0 0 100 100" className="w-full overflow-visible">
                  <path d={WAX} filter="url(#wax)" className="fill-sea" />
                  <circle cx="50" cy="50" r="33" className="fill-black/15" />
                  <circle
                    cx="50"
                    cy="50"
                    r="33"
                    className="fill-none stroke-black/30 [stroke-width:2]"
                  />
                  <circle cx="50.8" cy="51" r="33.5" className="fill-none stroke-white/30" />
                </svg>
                <img
                  src="/logos/main-logo.svg"
                  alt=""
                  className="absolute h-[46%] opacity-75 drop-shadow-[0_-1px_0.5px_rgb(0_0_0/0.5)]"
                />
              </span>
            </div>
          </div>
        </div>
        {/* Same pill as the dock of the automatic tour */}
        <div className="download absolute inset-x-0 bottom-6 z-10 flex justify-center">
          <div className="rounded-full border border-background/40 bg-primary p-1 shadow-lg">
            <Button asChild className="rounded-full ring-offset-primary hover:bg-background/15">
              <a
                href="/pdf/invite.pdf"
                download="invitacion-esther-y-javier.pdf"
                onClick={onDownload}
              >
                <FileDown aria-hidden />
                Descargar invitación
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Farewell after the modal: an envelope opens over black and leaves the invitation floating. */
const Invitation = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const opener = useRef<Element | null>(null);
  const leave = useRef<Leave>(null);

  const close = () => {
    const dissolve = leave.current;
    // A second press does not wait for the transition
    leave.current = null;
    if (dissolve) dissolve(onClose);
    else onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogPortal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-[9999] outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-500"
          // Focus the scene: the download button is still hidden inside the envelope
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            opener.current = document.activeElement;
            (event.currentTarget as HTMLElement).focus();
          }}
          // There is no DialogTrigger for Radix to give the focus back to
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            // The painting leaves at the top of the page, far from the button in the footer
            if (window.scrollY)
              (opener.current as HTMLElement | null)?.focus({ preventScroll: true });
          }}
        >
          <DialogTitle className="sr-only">Invitación de boda</DialogTitle>
          <Scene leave={leave} />
          {/* Inverts what is behind: white on the night, ink on the paper */}
          <DialogX className="right-2 top-2 text-white mix-blend-difference sm:right-4 sm:top-4" />
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
};

export default Invitation;
