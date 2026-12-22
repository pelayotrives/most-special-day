import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION_OK } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

/** Embedded map that goes from grey to colour as it scrolls into view. */
const Map = ({ title, src }: { title: string; src: string }) => {
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        ref.current,
        { filter: "grayscale(1)" },
        {
          filter: "grayscale(0)",
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 80%",
            end: "bottom bottom-=64",
            scrub: 0.6,
          },
        }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <iframe
      ref={ref}
      title={title}
      src={src}
      className="h-80 w-full rounded-lg border-none lg:h-96"
      allowFullScreen
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
};

export default Map;
