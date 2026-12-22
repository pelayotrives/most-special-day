import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { MOTION_OK, whileHeld } from "@/lib/scroll";

const VERTEX = `
attribute vec2 a;
varying vec2 uv;
void main() { uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

// `p` usa el radio de la flor como unidad y su centro como origen, igual en las dos imágenes.
const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D ink, real;
uniform float t;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec2 p = vec2(uv.x * 2.5 - 1.25, (1. - uv.y) * 4.3 - 1.2);
  float r = length(p);
  float stem = smoothstep(.75, 1.05, p.y);
  float n = mix(noise(p * 6.), .5, stem);

  // El cambio nace en el centro y sale hacia fuera a mechones
  float k = smoothstep(0., 1., t * 2.2 - min(r, 1.) * .5 - max(r - 1., 0.) * .2 - n * .4);

  // Tinta: las líneas se abren y se aclaran a la vez que el fondo se oscurece
  vec2 q = p * (1. - .12 * k);
  vec4 a = texture2D(ink, vec2(.5 + q.x * .4, (480. + 400. * q.y) / 1720.));
  float inkA = a.a * (1. - smoothstep(.45, 1., k));
  vec3 inkC = mix(vec3(.08), vec3(1., .96, .88), max(smoothstep(.1, .55, k), smoothstep(.22, .34, t)));

  // Foto: el vilano brota desde cada semilla hasta su tamaño real
  vec2 s = p * mix(mix(1.5, 1., k), 1., stem) + (n - .5) * .2 * (1. - k);
  s.x -= .14 * smoothstep(.5, 1., s.y) + .05 * smoothstep(1., 3.1, p.y);
  vec2 ph = vec2((530. + 345. * s.x) / 1024., (329. + 345. * s.y) / 683.);
  vec3 c = texture2D(real, clamp(ph, .002, .985)).rgb;
  float edge = smoothstep(0., .04, ph.y) * smoothstep(0., .05, ph.x) * smoothstep(1., .95, ph.x);
  float realA = smoothstep(.05, .45, max(c.r, max(c.g, c.b))) * edge * smoothstep(.2, .95, k);

  float alpha = realA + inkA * (1. - realA);
  gl_FragColor = vec4(c * realA + inkC * inkA * (1. - realA), alpha);
}`;

const loadImage = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

async function createMorph(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
  if (!gl) return null;
  const images = await Promise.all(
    ["/images/dandelion-ink.webp", "/images/dandelion-real.jpg"].map(loadImage)
  );

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);

  images.forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  });
  gl.uniform1i(gl.getUniformLocation(program, "ink"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "real"), 1);

  const t = gl.getUniformLocation(program, "t");
  return (progress: number) => {
    gl.uniform1f(t, progress);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** Dibujo a tinta que se convierte en una foto real mientras el Panel `panelId` está retenido. */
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
