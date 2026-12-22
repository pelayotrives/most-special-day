import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** ScrollTrigger que avanza mientras el Panel `id` está retenido por su `hold`. */
export const whileHeld = (id: string): ScrollTrigger.Vars => ({
  // Elemento y no selector: dentro de un gsap.context con scope no se encontraría
  trigger: document.getElementById(`${id}-hold`),
  start: "top bottom",
  end: "bottom bottom",
  scrub: 1,
  invalidateOnRefresh: true,
});
