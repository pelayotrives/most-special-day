import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  id: string;
  className?: string;
  /** Height of the extra scroll during which the panel stays still, e.g. "h-[100svh]" */
  hold?: string;
  children: React.ReactNode;
}

/** Full-screen block that sticks at its end while the next one covers it. */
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

  // Tabbing backwards can focus something in a covered panel, so uncover it
  const uncover = (event: React.FocusEvent) => {
    // React also bubbles focus from portals, which are not inside the panel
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
      {/* The anchor sits outside because a sticky element does not keep its real position */}
      <div id={id} ref={anchor} className="scroll-mt-16" />
      <section ref={panel} onFocus={uncover} className={cn("panel bg-background", className)}>
        {children}
      </section>
      {hold && <div id={`${id}-hold`} aria-hidden className={cn("motion-reduce:hidden", hold)} />}
    </>
  );
};

export default Panel;
