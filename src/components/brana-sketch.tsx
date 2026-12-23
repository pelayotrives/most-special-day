import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { MOTION_OK, whileHeld } from "@/lib/scroll";

// Size of the drawing the strokes were made for
const WIDTH = 1600;
const HEIGHT = 900;
// Part of the width that narrow screens must show: the whole church
const CHURCH = 560;
// Share of the progress that each stroke takes to be drawn
const STROKE = 0.05;

/** Tile that rubs out random specks, like paper showing through the charcoal. */
const createGrain = () => {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 256;
  const context = tile.getContext("2d")!;
  const pixels = context.createImageData(256, 256);
  for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = Math.random() ** 1.6 * 255;
  context.putImageData(pixels, 0, 0);
  return tile;
};

/** White charcoal drawing of the sanctuary of La Braña, sketched while the Panel `panelId` is held. */
const BranaSketch = ({ panelId, className }: { panelId: string; className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext("2d")!;
    const grain = context.createPattern(createGrain(), "repeat")!;
    const sketch = { t: 0 };
    let strokes: { path: Path2D; w: number; o: number; l: number }[] = [];
    let cancelled = false;

    const draw = () => {
      const { width, height } = canvas;
      context.resetTransform();
      context.clearRect(0, 0, width, height);
      if (!sketch.t) return;

      // Rests on the bottom edge and spans the panel, always with the whole church in view
      const scale = Math.max(width / WIDTH, Math.min(height / HEIGHT, width / CHURCH));
      context.setTransform(
        scale,
        0,
        0,
        scale,
        (width - WIDTH * scale) / 2,
        height - HEIGHT * scale
      );
      context.strokeStyle = "#ffffff";
      for (const [i, { path, w, o, l }] of strokes.entries()) {
        const drawn = (sketch.t - (i / strokes.length) * (1 - STROKE)) / STROKE;
        if (drawn <= 0) break;
        context.setLineDash(drawn < 1 ? [l * drawn, l] : []);
        context.lineWidth = w;
        context.globalAlpha = o;
        context.stroke(path);
      }

      context.resetTransform();
      context.globalAlpha = 1;
      context.globalCompositeOperation = "destination-out";
      context.fillStyle = grain;
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = "source-over";
    };

    import("../utils/brana-strokes.json")
      .then(({ default: data }) => {
        if (cancelled) return;
        strokes = data.map(({ d, ...stroke }) => ({ ...stroke, path: new Path2D(d) }));
        draw();
      })
      .catch((error) => console.error("No se ha podido cargar el boceto de La Braña:", error));

    const observer = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      draw();
    });
    observer.observe(canvas);

    const mm = gsap.matchMedia();
    mm.add({ motion: MOTION_OK, still: "(prefers-reduced-motion: reduce)" }, (media) => {
      if (media.conditions!.still) {
        sketch.t = 1;
        draw();
        return;
      }
      // Same 10 units as the Dandelion timeline, whose background starts to darken at 2
      gsap
        .timeline({ scrollTrigger: whileHeld(panelId) })
        .fromTo(sketch, { t: 0 }, { t: 1, duration: 6.5, ease: "none", onUpdate: draw }, 2)
        .to({}, { duration: 1.5 });
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      mm.revert();
    };
  }, [panelId]);

  return <canvas ref={ref} aria-hidden className={`absolute inset-0 size-full ${className}`} />;
};

export default BranaSketch;
