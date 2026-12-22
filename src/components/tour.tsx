import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Pause, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

// Fracción de la altura de la ventana que se recorre por segundo
const SPEED = 0.22;
// Espera al final de cada sección, en ms
const REST = 2000;

/** Píxeles que faltan hasta el final de la sección actual (Infinity si ya no quedan). */
const toSectionEnd = () => {
  const ends = [...document.querySelectorAll(".panel")]
    .slice(1)
    // El ancla previa al panel no es sticky: marca dónde acaba de verdad la sección anterior
    .map((panel) => panel.previousElementSibling!.getBoundingClientRect().top);
  ends.push(document.querySelector("main")!.getBoundingClientRect().bottom);
  return Math.min(...ends.map((end) => end - window.innerHeight).filter((px) => px > 1));
};

const Tour = () => {
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const playing = state === "playing";

  useEffect(() => {
    if (!playing) return;

    let y = window.scrollY;
    let last = performance.now();
    let restUntil = 0;
    let frame = requestAnimationFrame(function step(now) {
      // Tope de 50 ms: al volver de otra pestaña no debe pegar un salto
      const distance = (Math.min(now - last, 50) / 1000) * window.innerHeight * SPEED;
      last = now;
      if (now >= restUntil) {
        const left = toSectionEnd();
        if (left <= distance) restUntil = now + REST;
        y += Math.min(distance, left);
        window.scrollTo({ top: y, behavior: "instant" });
      }
      if (y >= document.documentElement.scrollHeight - window.innerHeight) setState("idle");
      else frame = requestAnimationFrame(step);
    });

    // Cualquier gesto pausa y devuelve el control; los botones de la guía van por su clic
    const pause = (event: Event) => {
      if (!(event.target as Element).closest?.("[data-tour]")) setState("paused");
    };
    const gestures = ["wheel", "touchstart", "pointerdown", "keydown"];
    gestures.forEach((name) => window.addEventListener(name, pause, { passive: true }));

    return () => {
      cancelAnimationFrame(frame);
      gestures.forEach((name) => window.removeEventListener(name, pause));
    };
  }, [playing]);

  return (
    <>
      <Button
        data-tour
        variant="outline"
        className="h-11 rounded-full border-foreground"
        onClick={() => setState("playing")}
      >
        <Play aria-hidden />
        Guíame solo
      </Button>
      {state !== "idle" &&
        createPortal(
          <div
            data-tour
            role="group"
            aria-label="Guía automática"
            className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 gap-1 rounded-full border border-background/40 bg-primary p-1 shadow-lg"
          >
            <Button
              autoFocus
              className="w-28 rounded-full ring-offset-primary hover:bg-background/15"
              onClick={() => setState(playing ? "paused" : "playing")}
            >
              {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
              {playing ? "Pausar" : "Proseguir"}
            </Button>
            <Button
              className="rounded-full ring-offset-primary hover:bg-background/15"
              onClick={() => setState("idle")}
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
