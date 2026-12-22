import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  id: string;
  className?: string;
  /** Alto del scroll extra durante el que el panel se queda quieto, p. ej. "h-[100svh]" */
  hold?: string;
  children: React.ReactNode;
}

/** Bloque a pantalla completa que se queda fijo al final mientras el siguiente lo tapa. */
const Panel = ({ id, className, hold, children }: PanelProps) => {
  const anchor = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = panel.current!;
    const observer = new ResizeObserver(() =>
      el.style.setProperty("--panel-height", `${el.offsetHeight}px`)
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Al tabular hacia atrás el foco puede caer en un panel ya tapado: se vuelve a descubrir
  const uncover = (event: React.FocusEvent) => {
    // React también propaga aquí el foco de los portales, que no están dentro del panel
    if (!panel.current!.contains(event.target)) return;
    if (!event.target.matches(":focus-visible")) return;
    const held = document.getElementById(`${id}-hold`)?.offsetHeight ?? 0;
    const covered =
      panel.current!.getBoundingClientRect().top -
      anchor.current!.getBoundingClientRect().top -
      held;
    if (covered > 0) window.scrollBy({ top: -covered, behavior: "instant" });
  };

  return (
    <>
      {/* El ancla va fuera porque un elemento sticky no conserva su posición real */}
      <div id={id} ref={anchor} className="scroll-mt-16" />
      <section ref={panel} onFocus={uncover} className={cn("panel bg-background", className)}>
        {children}
      </section>
      {hold && <div id={`${id}-hold`} aria-hidden className={cn("motion-reduce:hidden", hold)} />}
    </>
  );
};

export default Panel;
