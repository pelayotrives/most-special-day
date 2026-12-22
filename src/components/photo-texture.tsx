import { useEffect, useRef } from "react";
import { fullCanvasShader } from "@/lib/webgl";

const FRAGMENT = `
uniform vec2 size;

// Thin wobbly line that only exists between two heights
float scratch(vec2 p, float seed) {
  float x = size.x * hash(vec2(seed, 1.)) + (noise(vec2(p.y * .012, seed * 9.)) - .5) * 26.;
  float from = hash(vec2(seed, 2.)) * .8, to = from + .08 + .3 * hash(vec2(seed, 3.));
  float y = p.y / size.y;
  float broken = smoothstep(.3, .55, noise(vec2(p.y * .06, seed * 5.)));
  return smoothstep(1., .2, abs(p.x - x)) * smoothstep(from, from + .03, y) * smoothstep(to, to - .03, y) * broken;
}

// Fold across a corner: distance to the line through both points
float fold(vec2 p, vec2 a, vec2 b) {
  vec2 n = normalize(vec2(b.y - a.y, a.x - b.x));
  return dot(p - a, n) + (noise(p * .05) - .5) * 2.;
}

void main() {
  vec2 p = uv * size;
  float grain = (hash(floor(p * 1.5)) - .5) * .6 + (noise(p * .9) - .5) * .5;

  vec2 cell = floor(p / 38.), f = fract(p / 38.) * 38.;
  vec2 spot = 6. + 26. * vec2(hash(cell + 3.), hash(cell + 8.));
  float dust = smoothstep(.5 + 1.3 * hash(cell + 5.), 0., length(f - spot)) * step(.62, hash(cell));

  float lines = 0.;
  for (int i = 0; i < 9; i++) lines += scratch(p, float(i) + 1.7) * (.25 + .5 * hash(vec2(float(i), 4.)));

  vec2 e = min(p, size - p);
  float edge = min(e.x, e.y) + (noise(p * .035) - .5) * 46. + (noise(p * .2) - .5) * 12.;
  float wear = smoothstep(26., 0., edge);

  float unit = min(size.x, size.y);
  float a = fold(p, vec2(size.x - unit * .3, size.y), vec2(size.x, size.y - unit * .24));
  float b = fold(p, vec2(0., unit * .2), vec2(unit * .15, 0.));
  float crease = smoothstep(1.3, 0., abs(a)) + smoothstep(1.3, 0., abs(b));
  float creaseShade = smoothstep(12., 0., abs(a + 5.)) + smoothstep(12., 0., abs(b + 5.));

  float sheen = smoothstep(.35, 0., abs(uv.x * .8 + uv.y * .6 - 1.02)) * .1;
  float vignette = smoothstep(.45, .95, length(uv - .5) * 1.25);

  float light = clamp(max(grain, 0.) * .34 + dust * .75 + lines + wear * .5 + crease * .5 + sheen, 0., 1.);
  float dark = clamp(max(-grain, 0.) * .4 + creaseShade * .16 + vignette * .3, 0., 1.);
  color = vec4(vec3(1., .98, .94) * light, light + dark * (1. - light));
}`;

/** Grain, dust, scratches and worn edges of an old print. Drawn once, over the photo. */
const PhotoTexture = ({ className }: { className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
    const uniform = gl && fullCanvasShader(gl, FRAGMENT);
    if (!gl || !uniform) return;

    const observer = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniform("size"), canvas.clientWidth, canvas.clientHeight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return <canvas ref={ref} aria-hidden className={`absolute inset-0 size-full ${className}`} />;
};

export default PhotoTexture;
