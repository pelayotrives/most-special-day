import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** ScrollTrigger that progresses while the Panel `id` is held by its `hold`. */
export const whileHeld = (id: string): ScrollTrigger.Vars => ({
  // An element, not a selector: a scoped gsap.context would not find it
  trigger: document.getElementById(`${id}-hold`),
  start: "top bottom",
  end: "bottom bottom",
  scrub: 1,
  invalidateOnRefresh: true,
});
