import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { MOTION_OK, whileHeld } from "@/lib/scroll";
import { fullCanvasShader, loadImage } from "@/lib/webgl";

// `p` is measured in flower radii from the flower centre, so it maps to the same spot in both images.
const FRAGMENT = `
uniform sampler2D ink, real;
uniform float t;

void main() {
  vec2 p = vec2(uv.x * 2.5 - 1.25, (1. - uv.y) * 4.3 - 1.2);
  float r = length(p);
  float stem = smoothstep(.75, 1.05, p.y);
  float n = mix(noise(p * 6.), .5, stem);

  // The change starts at the centre and spreads outwards in tufts
  float k = smoothstep(0., 1., t * 2.2 - min(r, 1.) * .5 - max(r - 1., 0.) * .2 - n * .4);

  // Ink: lines open up and brighten while the background darkens
  vec2 q = p * (1. - .12 * k);
  vec4 a = texture(ink, vec2(.5 + q.x * .4, (480. + 400. * q.y) / 1720.));
  float inkA = a.a * (1. - smoothstep(.45, 1., k));
  vec3 inkC = mix(vec3(.08), vec3(1., .96, .88), max(smoothstep(.1, .55, k), smoothstep(.22, .34, t)));

  // Photo: the fluff grows out of each seed up to its real size
  vec2 s = p * mix(mix(1.5, 1., k), 1., stem) + (n - .5) * .2 * (1. - k);
  s.x -= .14 * smoothstep(.5, 1., s.y) + .05 * smoothstep(1., 3.1, p.y);
  vec2 ph = vec2((530. + 345. * s.x) / 1024., (329. + 345. * s.y) / 683.);
  vec3 c = texture(real, clamp(ph, .002, .985)).rgb;
  float edge = smoothstep(0., .04, ph.y) * smoothstep(0., .05, ph.x) * smoothstep(1., .95, ph.x);
  float realA = smoothstep(.05, .45, max(c.r, max(c.g, c.b))) * edge * smoothstep(.2, .95, k);

  float alpha = realA + inkA * (1. - realA);
  color = vec4(c * realA + inkC * inkA * (1. - realA), alpha);
}`;

async function createMorph(canvas: HTMLCanvasElement) {
  // Images first: a second mount shares the context and would switch programs during the wait
  const images = await Promise.all(
    ["/images/dandelion-ink.webp", "/images/dandelion-real.jpg"].map(loadImage)
  );
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
  const uniform = gl && fullCanvasShader(gl, FRAGMENT);
  if (!gl || !uniform) return null;

  images.forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  });
  gl.uniform1i(uniform("ink"), 0);
  gl.uniform1i(uniform("real"), 1);

  const t = uniform("t");
  return (progress: number) => {
    gl.uniform1f(t, progress);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** Ink drawing that morphs into a real photo while the Panel `panelId` is held. */
const Dandelion = ({ panelId, className }: { panelId: string; className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const panel = canvas.closest("section")!;
    const morph = { t: 0 };
    let draw: ((progress: number) => void) | null = null;
    let cancelled = false;

    createMorph(canvas)
      .then((fn) => {
        if (cancelled) return;
        draw = fn;
        draw?.(morph.t);
      })
      .catch((error) => console.error("No se ha podido cargar el diente de león:", error));

    const mm = gsap.matchMedia();
    mm.add({ motion: MOTION_OK, still: "(prefers-reduced-motion: reduce)" }, (context) => {
      const night = { backgroundColor: "#141414", color: "#ffffff" };
      if (context.conditions!.still) {
        morph.t = 1;
        gsap.set(panel, night);
        draw?.(1);
        return;
      }
      gsap
        .timeline({ defaults: { ease: "none" }, scrollTrigger: whileHeld(panelId) })
        .fromTo(morph, { t: 0 }, { t: 1, duration: 8, onUpdate: () => draw?.(morph.t) }, 0.5)
        .fromTo(canvas, { rotation: 4 }, { rotation: -3, duration: 9 }, 0)
        .to(panel, { backgroundColor: night.backgroundColor, duration: 1.6 }, 2)
        .to(panel, { color: night.color, duration: 0.2 }, 2.4)
        .set(panel.querySelector(".night"), { display: "block" }, 3)
        .to({}, { duration: 1.5 });
    });

    return () => {
      cancelled = true;
      mm.revert();
    };
  }, [panelId]);

  return (
    <canvas
      ref={ref}
      width={1000}
      height={1720}
      aria-hidden
      className={`origin-bottom ${className}`}
    />
  );
};

export default Dandelion;
