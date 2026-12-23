import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Gauge, Pause, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MOTION_OK } from "@/lib/scroll";

// Fraction of the viewport height covered per second
const SPEED = 0.22;
// Rest at the end of each section, in ms
const REST = 2000;
// Time each carousel slide stays on screen, in ms
const SLIDE = 1600;
// Each tap on the speed button moves on to the next one, and the last goes back to normal
const RATES = [1, 1.25, 1.5, 2];

/** Section whose end comes next and the pixels left to reach it, if any. */
const nextSectionEnd = () => {
  const panels = [...document.querySelectorAll(".panel")];
  return panels
    .map((panel, i) => {
      // The anchor before a panel is not sticky: it marks where the previous section really ends
      const end = panels[i + 1]
        ? panels[i + 1].previousElementSibling!.getBoundingClientRect().top
        : panel.parentElement!.getBoundingClientRect().bottom;
      return { panel, left: end - window.innerHeight };
    })
    .find(({ left }) => left > 1);
};

const Tour = ({ onEnd }: { onEnd: () => void }) => {
  const [state, setState] = useState<"idle" | "playing" | "paused" | "leaving">("idle");
  const playing = state === "playing";
  const [rate, setRate] = useState(RATES[0]);
  // Read on every frame, so that changing it does not restart the step in progress
  const pace = useRef(rate);
  const dock = useRef<HTMLDivElement>(null);
  // Carousel being shown; kept in a ref so that pausing does not lose the remaining slides
  const carousel = useRef<{ next: HTMLButtonElement; slides: number; at: number } | null>(null);

  const changeRate = (next: number) => {
    pace.current = next;
    setRate(next);
  };

  useEffect(() => {
    if (!playing) return;

    let y = window.scrollY;
    let last = performance.now();
    let restUntil = 0;
    // The visitor scrolled away while paused
    if (carousel.current && Math.abs(carousel.current.at - y) > 2) carousel.current = null;

    let frame = requestAnimationFrame(function step(now) {
      // Capped at 50 ms so that coming back from another tab does not cause a jump
      const distance =
        (Math.min(now - last, 50) / 1000) * window.innerHeight * SPEED * pace.current;
      last = now;

      if (now >= restUntil && carousel.current) {
        const { next, slides } = carousel.current;
        if (slides > 0 && !next.disabled) {
          next.click();
          carousel.current.slides--;
          restUntil = now + SLIDE / pace.current;
        } else carousel.current = null;
      } else if (now >= restUntil) {
        const section = nextSectionEnd();
        // 2 px margin: 1 that nextSectionEnd already skips and 1 from scroll rounding
        if (section && section.left <= distance + 2) {
          y = window.scrollY + section.left;
          restUntil = now + REST / pace.current;
          const next = section.panel.querySelector<HTMLButtonElement>("[data-carousel-next]");
          const slides =
            section.panel.querySelectorAll('[aria-roledescription="slide"]').length - 1;
          if (next) carousel.current = { next, slides, at: y };
        } else {
          // Follow the page if a section above changed height
          if (Math.abs(window.scrollY - y) > 1) y = window.scrollY;
          y += distance;
        }
        window.scrollTo({ top: y, behavior: "instant" });
      }

      if (y >= document.documentElement.scrollHeight - window.innerHeight) {
        setState("leaving");
        onEnd();
      } else frame = requestAnimationFrame(step);
    });

    // Any gesture pauses and hands control back; the tour buttons rely on their own click
    const pause = (event: Event) => {
      if (!(event.target as Element).closest?.("[data-tour]")) setState("paused");
    };
    const gestures = ["wheel", "touchstart", "pointerdown", "keydown"];
    gestures.forEach((name) => window.addEventListener(name, pause, { passive: true }));

    return () => {
      cancelAnimationFrame(frame);
      gestures.forEach((name) => window.removeEventListener(name, pause));
    };
  }, [playing, onEnd]);

  // The dock shrinks into a drop while it blurs away
  useEffect(() => {
    if (state !== "leaving") return;
    const { offsetWidth, offsetHeight } = dock.current!;
    const morph = window.matchMedia(MOTION_OK).matches
      ? [
          { width: `${offsetWidth}px`, filter: "blur(0)", opacity: 1, scale: 1 },
          { width: `${offsetHeight}px`, filter: "blur(5px)", opacity: 0.9, scale: 1, offset: 0.6 },
          { width: `${offsetHeight}px`, filter: "blur(16px)", opacity: 0, scale: 1.5 },
        ]
      : [{ opacity: 1 }, { opacity: 0 }];
    const animation = dock.current!.animate(morph, {
      duration: 700,
      easing: "cubic-bezier(0.5, 0, 0.2, 1)",
      fill: "forwards",
    });
    animation.onfinish = () => setState("idle");
    return () => animation.cancel();
  }, [state]);

  return (
    <>
      <Button
        data-tour
        variant="outline"
        className="h-11 rounded-full border-foreground"
        onClick={() => {
          changeRate(RATES[0]);
          setState("playing");
        }}
      >
        <Play aria-hidden />
        Guíame solo
      </Button>
      {state !== "idle" &&
        createPortal(
          <div
            ref={dock}
            data-tour
            inert={state === "leaving"}
            role="group"
            aria-label="Guía automática"
            className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 justify-center overflow-hidden rounded-full border border-background/40 bg-primary p-1 shadow-lg"
          >
            <Button
              autoFocus
              className="rounded-full pl-4 pr-2.5 ring-offset-primary hover:bg-background/15"
              onClick={() => setState(playing ? "paused" : "playing")}
            >
              {state === "paused" ? <Play aria-hidden /> : <Pause aria-hidden />}
              {state === "paused" ? "Proseguir" : "Pausar"}
            </Button>
            <Button
              aria-label={`Velocidad ${rate.toLocaleString("es")}×`}
              className="w-16 rounded-full px-0 tabular-nums ring-offset-primary hover:bg-background/15"
              onClick={() => changeRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length])}
            >
              <Gauge aria-hidden />
              {rate.toLocaleString("es")}×
            </Button>
            <Button
              className="rounded-full pl-2.5 pr-4 ring-offset-primary hover:bg-background/15"
              onClick={() => setState("leaving")}
            >
              <Square aria-hidden />
              Parar
            </Button>
          </div>,
          document.body
        )}
    </>
  );
};

export default Tour;
