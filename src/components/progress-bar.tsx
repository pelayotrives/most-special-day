import { useEffect, useRef } from "react";

/** How much of the page has been scrolled. Only the intro goes above it. */
const ProgressBar = () => {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const { scrollHeight, clientHeight } = document.documentElement;
      bar.current!.style.scale = `${window.scrollY / (scrollHeight - clientHeight)} 1`;
    };
    update();
    // The page also changes height, e.g. when the accordion opens
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[9998] h-1 bg-foreground"
    >
      <div ref={bar} className="h-full origin-left bg-ochre [scale:0_1]" />
    </div>
  );
};

export default ProgressBar;
