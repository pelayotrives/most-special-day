import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import toast from "react-hot-toast";
import { Copy } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { MOTION_OK, whileHeld } from "@/lib/scroll";
import Section from "./section";

gsap.registerPlugin(SplitText);

const IBAN = "ES18 0239 0806 7737 1665 6826";

const copyIban = () =>
  navigator.clipboard
    .writeText(IBAN)
    .then(() => toast.success("¡IBAN copiado!"))
    .catch((err) => {
      console.error("Error al copiar el IBAN: ", err);
      toast.error("No se ha podido copiar el IBAN");
    });

const Gift = () => {
  const [open, setOpen] = useState("");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(root);

    mm.add(MOTION_OK, () => {
      const { chars } = SplitText.create(".ode", { type: "words,chars" });
      gsap.set(chars, { opacity: 0 });

      // Un dedo que toca el desplegable, una sola vez
      const tap = gsap
        .timeline({ paused: true })
        .fromTo(".tap", { opacity: 0, scale: 2.4 }, { opacity: 0.9, scale: 1, duration: 0.45 })
        .to("h3 button", { scale: 0.985, duration: 0.12 })
        .call(() => setOpen("cuenta"))
        .to("h3 button", { scale: 1, duration: 0.2 })
        .to(".tap", { opacity: 0, scale: 2.8, duration: 0.5 }, "<");

      const writing = gsap.timeline({
        scrollTrigger: { ...whileHeld("regalo"), start: "top bottom+=20%" },
        onUpdate: () => {
          if (writing.progress() > 0.72) tap.play();
        },
      });
      writing
        .to(chars, { opacity: 1, duration: 0.01, stagger: { amount: 0.7 } })
        .to({}, { duration: 0.29 });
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
            className="tap pointer-events-none absolute right-[-0.625rem] top-[0.625rem] size-9 rounded-full border-2 border-ochre bg-ochre/40 opacity-0"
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
              <Button variant="outline" size="sm" className="mt-5" onClick={copyIban}>
                <Copy aria-hidden />
                Copiar IBAN
              </Button>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </Section>
  );
};

export default Gift;
