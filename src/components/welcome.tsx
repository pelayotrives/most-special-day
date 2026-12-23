import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { MOTION_OK } from "@/lib/scroll";
import Strokes from "../utils/names-strokes.json";
import Sprig from "../utils/sprig.json";
import Handwriting, { PEN_STEPS } from "./handwriting";

// Time between the end of the opening transition and the message, in ms
const DELAY = 2000;

/** Dandelion that grows along the corner of the frame. */
const Corner = ({ className }: { className: string }) => (
  <svg
    aria-hidden
    viewBox="0 0 200 200"
    className={`pointer-events-none absolute w-28 fill-none stroke-ochre [stroke-linecap:round] sm:w-40 ${className}`}
  >
    {Sprig.map((d, i) => (
      <path
        key={i}
        d={d}
        style={{ animationDelay: `${400 + i * 90}ms` }}
        className="duration-1000 animate-in fade-in fill-mode-both motion-reduce:animate-none"
      />
    ))}
  </svg>
);

/** Both names, written by hand once the message is open. */
const Signature = () => {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add(MOTION_OK, () => {
      const pens = Strokes.glyphs.flatMap((glyph) => glyph.pens);
      const tl = gsap.timeline({ delay: 0.9, defaults: { ease: "none" } });
      // Each stroke lasts as long as it measures, so the hand writes at a constant speed
      gsap.utils.toArray<SVGPathElement>(".pen").forEach((pen, i) => {
        tl.set(pen, { opacity: 1 });
        tl.fromTo(
          pen,
          { strokeDashoffset: PEN_STEPS },
          { strokeDashoffset: 0, duration: pens[i].length / 6000 }
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root}>
      {/* The seventh sign is the “&” */}
      <Handwriting
        writing={Strokes}
        role="img"
        aria-label="Esther & Javier"
        penClassName="motion-safe:opacity-0"
        className="mx-auto w-40 overflow-visible [&>g:nth-child(7)]:text-ochre"
      />
    </div>
  );
};

/** Message that greets each visit: the wedding is over and the site stays as a keepsake. */
const Welcome = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let timer = 0;
    let cancelled = false;
    const intro = document.querySelector(".intro")!.getAnimations();
    Promise.allSettled(intro.map(({ finished }) => finished)).then(() => {
      if (cancelled) return;
      timer = window.setTimeout(() => {
        // Do not interrupt visitors who already opened something or started the tour
        if (!document.querySelector("[role=dialog], [role=group][data-tour]")) setOpen(true);
      }, DELAY);
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-lg border-0 bg-foreground p-3 text-background duration-700 [&>button]:right-5 [&>button]:top-5">
        <div className="relative border border-ochre/70 px-6 py-20 text-center sm:px-16 sm:py-24">
          <div aria-hidden className="absolute inset-1 border border-ochre/30" />
          <Corner className="-left-1 -top-1" />
          <Corner className="-bottom-1 -right-1 rotate-180" />
          <div className="relative space-y-5">
            <DialogTitle className="font-display text-3xl font-normal italic leading-tight tracking-normal sm:text-4xl">
              Queridos amigos:
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-4 text-base leading-relaxed text-background/85">
                <p>
                  El 12/07/2025 nos casamos y lo celebramos en grande. Que estuvierais allí fue un
                  regalo maravilloso.
                </p>
                <p>
                  Esta web, que os acompañó hasta aquel día, forma ya parte de nuestro legado.
                  Aunque todo quede en el pasado, la guardamos como recuerdo, para volver a ella
                  siempre que queramos revivirlo.
                </p>
              </div>
            </DialogDescription>
            <Signature />
            <DialogClose asChild>
              <Button
                variant="outline"
                className="h-11 rounded-full border-ochre bg-transparent px-6 ring-offset-foreground hover:bg-ochre hover:text-foreground focus-visible:ring-ochre"
              >
                Revivir aquel día
              </Button>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default Welcome;
