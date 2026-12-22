import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import toast from "react-hot-toast";
import { Copy, HeartHandshake } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { MOTION_OK, whileHeld } from "@/lib/scroll";
import Section from "./section";

gsap.registerPlugin(SplitText);

const IBAN = "ES18 0239 0806 7737 1665 6826";

/** `silent` skips the error: browsers may refuse a copy that no click started. */
const copyIban = (silent = false) =>
  navigator.clipboard
    .writeText(IBAN)
    .then(() => toast.success("¡IBAN copiado!"))
    .catch((err) => {
      if (silent) return;
      console.error("Error al copiar el IBAN: ", err);
      toast.error("No se ha podido copiar el IBAN");
    });

const Gift = () => {
  const [open, setOpen] = useState("");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(root);

    mm.add(MOTION_OK, () => {
      // Measured on the anchors: a covered sticky panel still counts as being in the viewport
      const start = document.getElementById("regalo")!;
      const next = document.getElementById("sitios-de-interes")!;
      const isVisible = () =>
        start.getBoundingClientRect().top < window.innerHeight &&
        next.getBoundingClientRect().top > 0;

      const { chars } = SplitText.create(".ode", { type: "words,chars" });
      gsap.set(chars, { opacity: 0 });

      const copyButton = () => root.current?.querySelector<HTMLElement>(".copy");
      const toCopyButton = (side: "x" | "y") => (_: number, finger: HTMLElement) => {
        const from = finger.getBoundingClientRect();
        const to = copyButton()?.getBoundingClientRect() ?? from;
        return side === "x"
          ? to.x + to.width / 2 - from.x - from.width / 2
          : to.y + to.height / 2 - from.y - from.height / 2;
      };

      // A finger tapping the accordion and then the copy button, once per visit to the section
      const tap = gsap
        .timeline({ paused: true })
        .fromTo(".tap", { opacity: 0, scale: 2.4 }, { opacity: 0.9, scale: 1, duration: 0.45 })
        .to("h3 button", { scale: 0.985, duration: 0.12 })
        .call(() => setOpen("cuenta"))
        .to("h3 button", { scale: 1, duration: 0.2 })
        .to(".tap", { opacity: 0, scale: 2.8, duration: 0.5 }, "<")
        .set(".tap", { x: toCopyButton("x"), y: toCopyButton("y"), scale: 2.4 })
        .to(".tap", { opacity: 0.9, scale: 1, duration: 0.45 })
        .call(() => {
          const button = copyButton();
          if (!button) return;
          gsap.to(button, { scale: 0.95, duration: 0.12, yoyo: true, repeat: 1 });
          copyIban(true);
        })
        .to(".tap", { opacity: 0, scale: 2.8, duration: 0.5 }, "+=0.12");

      const writing = gsap.timeline({
        scrollTrigger: { ...whileHeld("regalo"), start: "top bottom+=20%" },
        onUpdate: () => {
          if (writing.progress() > 0.72 && isVisible()) tap.play();
        },
      });
      writing
        .to(chars, { opacity: 1, duration: 0.01, stagger: { amount: 0.7 } })
        .to({}, { duration: 0.29 });

      const reset = () => {
        if (isVisible()) return;
        tap.pause(0);
        setOpen("");
      };
      window.addEventListener("scroll", reset, { passive: true });

      // Closing it above the viewport must not move what the visitor is looking at
      const nextY = () => next.getBoundingClientRect().top + window.scrollY;
      let y = nextY();
      const observer = new ResizeObserver(() => {
        const shift = nextY() - y;
        y += shift;
        const wasPassed = next.getBoundingClientRect().top - shift <= 0;
        if (wasPassed) window.scrollBy({ top: shift, behavior: "instant" });
      });
      observer.observe(root.current!);

      return () => {
        window.removeEventListener("scroll", reset);
        observer.disconnect();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <Section id="regalo" title="Oda a la generosidad" hold="h-[150svh]">
      <div ref={root} className="space-y-8">
        <p className="ode font-display text-2xl italic leading-relaxed">
          No buscamos fortuna, solo tu compañía, <br />
          pero si un detalle quieres tener... ¡Qué alegría! <br />
          Tenemos una cuenta: ¡La hemos abierto conjunta! <br />
          Si quieres participar, mira abajo y apunta.
        </p>
        <Accordion
          type="single"
          collapsible
          value={open}
          onValueChange={setOpen}
          className="relative border-t"
        >
          <span
            aria-hidden
            className="tap pointer-events-none absolute z-10 right-[-0.625rem] top-[0.625rem] size-9 rounded-full border-2 border-ochre bg-ochre/40 opacity-0"
          />
          <AccordionItem value="cuenta">
            <AccordionTrigger>Cuenta bancaria</AccordionTrigger>
            <AccordionContent>
              <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[6rem_1fr] sm:gap-y-3">
                <dt className="text-muted-foreground">Titular</dt>
                <dd>Javier de la Vega | Esther Aragay</dd>
                <dt className="text-muted-foreground">IBAN</dt>
                <dd className="tabular-nums">{IBAN}</dd>
                <dt className="text-muted-foreground">Banco</dt>
                <dd>EVO Banco</dd>
              </dl>
              <Button variant="outline" size="sm" className="copy mt-5" onClick={() => copyIban()}>
                <Copy aria-hidden />
                Copiar IBAN
              </Button>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <Alert role="note" className="border-ochre bg-ochre-light">
          <HeartHandshake className="size-5" aria-hidden />
          <AlertTitle className="leading-normal">Ya no se aceptan donaciones</AlertTitle>
          <AlertDescription>
            La boda ya se ha celebrado. ¡Muchas gracias a todos por vuestras aportaciones!
          </AlertDescription>
        </Alert>
      </div>
    </Section>
  );
};

export default Gift;
