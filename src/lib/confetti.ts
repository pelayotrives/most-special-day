import { gsap } from "gsap";
import { Physics2DPlugin } from "gsap/Physics2DPlugin";
import { MOTION_OK } from "./scroll";

gsap.registerPlugin(Physics2DPlugin);

const COLORS = ["ochre", "ochre-light", "ochre-dark", "foreground", "background"];

/** Throws confetti from the middle of the screen; does nothing with reduced motion. */
export const throwConfetti = () => {
  if (!window.matchMedia(MOTION_OK).matches) return;

  const layer = document.createElement("div");
  layer.ariaHidden = "true";
  layer.className = "pointer-events-none fixed inset-0 z-[10000] overflow-hidden";
  const pieces = Array.from({ length: 140 }, (_, i) => {
    const piece = document.createElement("i");
    piece.className = "absolute left-1/2 top-[45%] shadow-sm";
    piece.style.width = `${gsap.utils.random(5, 10)}px`;
    piece.style.height = `${gsap.utils.random(8, 16)}px`;
    piece.style.background = `hsl(var(--${COLORS[i % COLORS.length]}))`;
    return piece;
  });
  layer.append(...pieces);
  document.body.append(layer);

  gsap.to(pieces, {
    duration: 3.2,
    ease: "none",
    physics2D: {
      velocity: () => gsap.utils.random(250, 1000),
      angle: () => gsap.utils.random(200, 340),
      gravity: 900,
    },
    rotationX: () => gsap.utils.random(-1080, 1080),
    rotationY: () => gsap.utils.random(-720, 720),
    rotation: () => gsap.utils.random(-360, 360),
    onComplete: () => layer.remove(),
  });
};
