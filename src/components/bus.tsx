import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { MOTION_OK, whileHeld } from "@/lib/scroll";

// Measured on bus.png, in image pixels
const IMAGE = { width: 1086, height: 328 };
const RADIUS = 44;
const WHEELS = [
  { x: 289, y: 268.5 },
  { x: 869, y: 267.5 },
];

const percent = (value: number, total: number) => `${(value / total) * 100}%`;

/** Bus that drives in from the edge of the screen and brakes once the Panel `panelId` is held. */
const Bus = ({ panelId }: { panelId: string }) => {
  const road = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // GSAP recalculates these on revert, when React has already emptied the ref
    const el = road.current!;
    const mm = gsap.matchMedia(el);

    mm.add(MOTION_OK, () => {
      // The bus rests at the right end of the road, so this places it just off screen
      const distance = () => el.getBoundingClientRect().right;
      const turns = () => {
        const bus = el.querySelector<HTMLElement>(".bus")!;
        const radius = (RADIUS / IMAGE.width) * bus.offsetWidth;
        return (distance() / radius) * (180 / Math.PI);
      };
      // power1.out is a constant deceleration; sharing it keeps the wheels from skidding
      const drive = { duration: 4, ease: "power1.out" };

      gsap
        .timeline({
          scrollTrigger: {
            ...whileHeld(panelId),
            start: "top bottom+=15%",
            scrub: false,
            toggleActions: "play none none reset",
          },
        })
        .fromTo(".bus", { x: () => -distance() }, { x: 0, ...drive }, 0)
        .fromTo(".bus-wheel", { rotation: () => -turns() }, { rotation: 0, ...drive }, 0)
        // Road vibration, then the nose dips while braking and springs back on stopping
        .to(".bus-body", { y: -1, duration: 0.16, ease: "sine.inOut", yoyo: true, repeat: 17 }, 0)
        .to(".bus-body", { rotation: 0.35, duration: 1.4, ease: "sine.in" }, 2.6)
        .to(".bus-body", { rotation: 0, duration: 1.1, ease: "elastic.out(1, 0.45)" }, 4);
    });

    return () => mm.revert();
  }, [panelId]);

  return (
    <div ref={road} aria-hidden>
      <div className="bus relative ml-auto w-72 sm:w-[28rem]">
        <img
          {...IMAGE}
          src="/images/bus.png"
          alt=""
          className="bus-body h-auto w-full origin-[50%_82%]"
        />
        {WHEELS.map(({ x, y }) => (
          <span
            key={x}
            className="bus-wheel absolute aspect-square rounded-full bg-[url(/images/bus.png)]"
            style={{
              width: percent(RADIUS * 2, IMAGE.width),
              left: percent(x - RADIUS, IMAGE.width),
              top: percent(y - RADIUS, IMAGE.height),
              backgroundSize: percent(IMAGE.width, RADIUS * 2),
              backgroundPosition: `${percent(x - RADIUS, IMAGE.width - RADIUS * 2)} ${percent(y - RADIUS, IMAGE.height - RADIUS * 2)}`,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default Bus;
