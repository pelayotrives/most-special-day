import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { MOTION_OK } from "@/lib/scroll";

const ESTH = [..."Esth"];
const JAVI = [..."Javi"];
// Letters in separate boxes lose the kerning of the font, so it is given back by hand (in em)
const KERNING: Record<string, number> = { t: -0.02, J: -0.065, a: -0.04, i: -0.01 };

/**
 * Easter egg: both names have six letters and end in “er”, so passing the cursor over them (or
 * tapping) only needs to swap the first four: some jump over the “&” and the others go under it.
 */
const Names = () => {
  const [swapped, setSwapped] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  // Where each letter was before the swap
  const before = useRef<Map<Element, number> | null>(null);

  const lefts = () =>
    new Map([...root.current!.children].map((el) => [el, el.getBoundingClientRect().left]));

  const swap = () => {
    if (gsap.isTweening(root.current!.children)) return;
    before.current = lefts();
    setSwapped((value) => !value);
  };

  useLayoutEffect(() => {
    const from = before.current;
    if (!from || !window.matchMedia(MOTION_OK).matches) return;
    const context = gsap.context(() => {
      const jump = { over: 0, under: 0 };
      for (const [el, left] of lefts()) {
        const x = from.get(el)! - left;
        if (el.matches(".and")) {
          gsap.from(el, { x, rotation: -360, duration: 1.1, ease: "back.inOut(1.4)" });
        } else if (!el.matches(".flies")) {
          gsap.from(el, { x, duration: 1.1, ease: "power2.inOut" });
        } else {
          const side = x < 0 ? "over" : "under";
          const sign = side === "over" ? -1 : 1;
          // The one in front leaves first, so that they do not pile up
          const turn = jump[side]++;
          const delay = (side === "over" ? ESTH.length - 1 - turn : turn) * 0.07;
          gsap.from(el, { x, duration: 0.9, delay, ease: "power2.inOut" });
          gsap.to(el, {
            keyframes: [
              { y: `${sign * 0.6}em`, rotation: sign * -14, scale: 1.12, ease: "sine.out" },
              { y: 0, rotation: 0, scale: 1, ease: "sine.in" },
            ],
            duration: 0.9,
            delay,
          });
        }
      }
    }, root);
    return () => context.revert();
  }, [swapped]);

  const letters = (text: string[], id: string) =>
    text.map((letter) => (
      <span
        key={id + letter}
        className="flies inline-block"
        style={{ marginRight: `${KERNING[letter] ?? 0}em` }}
      >
        {letter}
      </span>
    ));
  const esth = letters(ESTH, "esth");
  const javi = letters(JAVI, "javi");
  // These stay where they are, whichever name they finish
  const ending = (side: string) => (
    <span key={side} className="inline-block">
      er
    </span>
  );

  return (
    <>
      <span className="sr-only">Esther & Javier</span>
      <span
        ref={root}
        aria-hidden
        className="relative z-10 inline-block select-none whitespace-nowrap"
        onPointerEnter={(event) => event.pointerType === "mouse" && swap()}
        // Fingers do not hover, and scrolling must not trigger it
        onClick={(event) => (event.nativeEvent as PointerEvent).pointerType !== "mouse" && swap()}
      >
        {[
          ...(swapped ? javi : esth),
          ending("left"),
          <span key="and" className="and mx-[0.24em] inline-block italic text-ochre-dark">
            &
          </span>,
          ...(swapped ? esth : javi),
          ending("right"),
        ]}
      </span>
    </>
  );
};

export default Names;
