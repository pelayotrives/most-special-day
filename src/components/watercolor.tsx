import { type Ref, useEffect, useImperativeHandle, useRef } from "react";
import { fullCanvasShader, loadImage } from "@/lib/webgl";

const PAPER = "#f6f0e4";

// Kuwahara filter: each point takes the flattest of its four corners, like a brush loaded with one colour
const BRUSH = `
uniform sampler2D photo;

void main() {
  vec2 texel = 1. / vec2(textureSize(photo, 0));
  vec2 p = vec2(uv.x, 1. - uv.y);
  float best = 1e3;
  for (int corner = 0; corner < 4; corner++) {
    vec2 side = vec2(corner % 2 * 2 - 1, corner / 2 * 2 - 1);
    vec3 sum = vec3(0.), squares = vec3(0.);
    for (int i = 0; i < 5; i++) for (int j = 0; j < 5; j++) {
      vec3 c = texture(photo, p + side * vec2(i, j) * texel).rgb;
      sum += c;
      squares += c * c;
    }
    sum /= 25.;
    float spread = dot(squares / 25. - sum * sum, vec3(1.));
    if (spread < best) { best = spread; color = vec4(sum, 1.); }
  }
}`;

const WASH = `
uniform sampler2D painted;
uniform vec2 size;
uniform float t;

float fbm(vec2 p) { return noise(p) * .5 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 3.) * .2; }

void main() {
  // The photo rests on the bottom edge; narrow screens crop it to the church
  float width = max(size.x, min(size.y * 1.5, size.x / .66));
  vec2 p = vec2((uv.x - .5) * size.x, uv.y * size.y) / width;
  vec2 q = vec2(p.x + .5, p.y * 1.5);
  // Unsteady hand
  q += (vec2(fbm(p * 22.), fbm(p * 22. + 40.)) - .5) * .014;

  float n = fbm(p * 7. + 11.);
  float r = length((uv - .5) * size) / length(size * .5);

  // Colours start as a wet blur and sharpen while they dry
  vec3 c = texture(painted, q).rgb;
  vec3 wet = vec3(0.);
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 2.4;
    wet += texture(painted, q + vec2(cos(a), sin(a) * 1.5) * .034 * sqrt(float(i + 1) / 12.)).rgb / 12.;
  }
  vec3 edge = abs(texture(painted, q + vec2(.003, 0.)).rgb - c) + abs(texture(painted, q + vec2(0., .0045)).rgb - c);
  c = mix(wet, c, smoothstep(.35, .85, t + (n - .5) * .4));

  // Light washes go first and dark ones last
  float light = dot(c, vec3(.3, .59, .11));
  float wash = smoothstep(0., .3, t * 2.3 - .25 - r * .55 - n * .6 - (1. - light) * .5);

  // Pigment settles in the grain of the paper and gathers on the rim of each stain
  float density = .55 + .7 * fbm(p * 13. + 60.) + .3 * (noise(p * 520.) - .5);
  density += 1.1 * wash * (1. - wash) + 2. * min(dot(edge, vec3(.33)), .25) * smoothstep(.6, 1., t);
  // Bare paper around the painting, and thin washes behind the words
  vec2 border = min(uv, 1. - uv) * size / min(size.x, size.y);
  density *= smoothstep(.0, .07, min(border.x, border.y) + (n - .5) * .09);
  density *= smoothstep(1., .86, q.y + (n - .5) * .3 * step(1.02, size.y * 1.5 / width));
  float words = 1. - smoothstep(.16, .6, length((uv - .5) * vec2(1., 1.2)));
  density *= .8 * (size.x > size.y ? 1. - .84 * words : 1.);

  c = clamp(mix(vec3(light), c, 1.45), .04, 1.);
  vec3 paper = vec3(.965, .94, .894) * (1. - .05 * noise(p * 420.) - .03 * noise(p * 900.));
  float sheet = smoothstep(0., .12, t * 8. - r - n * .5);
  color = vec4(paper * pow(c, vec3(density * wash)), 1.) * sheet;
}`;

const createWatercolor = (canvas: HTMLCanvasElement, photo: HTMLImageElement) => {
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
  if (!gl) return null;

  const texture = (width: number, height: number, image: HTMLImageElement | null) => {
    const id = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, id);
    if (image) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    else
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return id;
  };

  // The brush is the expensive part, so it runs once into a texture
  const width = photo.naturalWidth * 2;
  const height = photo.naturalHeight * 2;
  const painted = texture(width, height, null);
  const buffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, painted, 0);
  texture(0, 0, photo);
  if (!fullCanvasShader(gl, BRUSH)) return null;
  gl.viewport(0, 0, width, height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const uniform = fullCanvasShader(gl, WASH);
  if (!uniform) return null;
  gl.bindTexture(gl.TEXTURE_2D, painted);
  const size = uniform("size");
  const t = uniform("t");
  return (progress: number) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform1f(t, progress);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
};

export type Paint = (progress: number) => void;

/** The sanctuary of La Braña painted live in watercolour; `ref` receives how to paint it from 0 to 1. */
const Watercolor = ({ ref }: { ref: Ref<Paint> }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);
  const draw = useRef<Paint | null>(null);

  useImperativeHandle(ref, () => (value) => {
    progress.current = value;
    draw.current?.(value);
  });

  useEffect(() => {
    const el = canvas.current!;
    let cancelled = false;

    // Without the painting, plain paper keeps the dark words readable
    const leaveBlank = () => {
      draw.current = (value) => (el.style.background = value ? PAPER : "");
      draw.current(progress.current);
    };
    loadImage("/images/santuario.webp")
      .then((photo) => {
        if (cancelled) return;
        draw.current = createWatercolor(el, photo);
        if (draw.current) draw.current(progress.current);
        else leaveBlank();
      })
      .catch((error) => {
        console.error("No se ha podido cargar la foto del santuario:", error);
        leaveBlank();
      });

    const observer = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
      draw.current?.(progress.current);
    });
    observer.observe(el);
    return () => {
      cancelled = true;
      draw.current = null;
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />;
};

export default Watercolor;
