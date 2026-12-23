import { type Ref, useEffect, useImperativeHandle, useRef } from "react";
import { fullCanvasShader, loadImage } from "@/lib/webgl";

const PAPER = "#f6f1e7";
const PENCIL = "#4a3a30";
// Part of the photo (500 x 333, plus a margin) that the drawing takes up
const VIEW = { x: -20, y: -15, width: 540, height: 390 };
// Strokes of brana-strokes.json that trace this same photo: the church and, last, the couple
const CHURCH = [227, 357];
const COUPLE = 2457;
// What stays unpainted (the bride and the face of the groom) and his suit, in the units of those strokes
const BARE =
  "M817 724L825 717L833 724L833 741L817 741ZM772 730L775 721L782 719L788 721L791 731L792 746L797 760L803 785L806 792L799 795L799 808L812 851L791 856L750 853L761 814L765 773L768 746Z";
const SUIT =
  "M817 741L833 741L840 745L846 769L841 794L837 795L836 855L816 857L814 795L803 792L806 770L810 746Z";
// Share of the progress spent on the pencil drawing
const DRAWING = 0.4;

// Simplifies the photo into patches: each point takes the flattest of its four corners
const PATCHES = `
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

// Three transparent washes over white paper, from light to dark. Units are pixels of the photo.
const WASHES = `
uniform sampler2D patches, couple;
uniform vec2 size;
uniform vec4 box;
uniform float ratio, t;

const vec2 CENTRE = vec2(255., 180.);

float fbm(vec2 p) { return noise(p) * .5 + noise(p * 2.03 + 7.) * .28 + noise(p * 4.1 + 3.) * .15 + noise(p * 8.3) * .07; }
float lum(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
vec3 look(vec2 p, float blur) { return textureLod(patches, vec2(p.x / 500., 1. - p.y / 333.), blur).rgb; }

// How much light the pigment mixed for a colour absorbs
vec3 pigment(vec3 c, vec2 p) {
  float l = lum(c), sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  // Greys are never black: they are mixed from ultramarine and sienna
  c = mix(l * mix(vec3(.84, .9, 1.12), vec3(1.12, .98, .8), smoothstep(.35, .65, fbm(p * .02 + 70.))), mix(vec3(l), c, 1.2), smoothstep(.03, .14, sat));
  vec3 light = clamp(c / max(c.r, max(c.g, c.b)), .2, .97);
  // Foliage is mixed from sap green and ochre, never straight from the tube
  float leaf = smoothstep(.05, .2, c.g - c.b);
  light = mix(light, light * vec3(.8, .82, .95) + vec3(.0, .0, .1), leaf);
  return -log(light);
}

// A wash covers where 'v' is positive; it dries darker along its edge
vec2 wash(float v, float softness, float start, float length_, vec2 p, float seed) {
  float spread = clamp((t - start) / length_, 0., 1.) * 2. - distance(p, CENTRE) / 620. - fbm(p * .022 + seed) * 1.25;
  float cover = smoothstep(0., softness, v) * smoothstep(0., .03, spread);
  float edge = smoothstep(.1, .0, v) + .8 * smoothstep(.12, 0., spread);
  return vec2(cover, .75 + .55 * edge);
}

void main() {
  vec2 px = vec2(uv.x * size.x, (1. - uv.y) * size.y);
  vec2 css = px / ratio;

  // Cold-pressed paper lit from one side
  float tooth = noise(css * .42) * .6 + noise(css * .9) * .4;
  float lit = tooth - noise((css + 1.1) * .42) * .6 - noise((css + 1.1) * .9) * .4;
  vec3 paper = vec3(.965, .945, .906) * (1. + lit * .055);
  // The sheet soaks up the dark from the middle
  float r = length((uv - .5) * size) / length(size * .5);
  float sheet = smoothstep(0., .1, t * 11. - r - fbm(css * .006) * .6);

  vec2 p = (px - box.xy) / box.z * ${VIEW.width}. + vec2(${VIEW.x}., ${VIEW.y}.);
  vec3 absorbed = vec3(0.);

  if (sheet > 0. && t > .1 && p.x > -90. && p.x < 590. && p.y > -80. && p.y < 420.) {
    // The brush does not follow the pencil exactly
    vec2 q = p + (vec2(fbm(p * .035), fbm(p * .035 + 50.)) - .5) * 9. + (vec2(noise(p * .3), noise(p * .3 + 9.)) - .5) * 1.6;
    vec3 near = look(q, 1.6), wide = look(q + 2., 3.6), far = look(q - 3., 4.6);
    float l = lum(near);
    float sat = max(near.r, max(near.g, near.b)) - min(near.r, min(near.g, near.b));

    // Loose outline of the painting, with the bristles running dry at the sides
    float bristle = noise(vec2(p.x * .06, p.y * .32));
    float inside = 1.02 - length((p - CENTRE) / vec2(252., 188.)) + (fbm(p * .016 + 20.) - .5) * .72 + (bristle - .5) * .05;
    inside -= smoothstep(312., 338., p.y + (bristle - .5) * 14.) * 1.5;

    float ragged = fbm(p * .05 + 80.) - .5;
    vec2 first = wash(min(inside, .73 - (l - sat * .55) + ragged * .3), .012, .22, .4, p, 1.);
    vec2 second = wash(min(inside - .1, .47 - l + ragged * .22), .012, .42, .36, p, 5.);
    vec2 third = wash(min(inside - .2, .25 - lum(look(q, .8)) + ragged * .1), .012, .62, .33, p, 9.);

    // Water pools carry the pigment away and leave cauliflower rims
    float flow = .5 + fbm(p * .018 + 33.) * 1.05, bloom = 1.;
    for (int i = 0; i < 6; i++) {
      vec2 at = vec2(hash(vec2(i, 2.)) * 500., hash(vec2(i, 6.)) * 250.);
      float d = distance(p, at) + (fbm(p * .09) - .5) * 34. - 20. - 22. * hash(vec2(i, 9.));
      bloom *= 1. - .38 * smoothstep(2., -5., d) + .4 * smoothstep(5., 0., abs(d));
    }

    absorbed += pigment(far, p) * first.x * first.y * .62 * flow * bloom;
    absorbed += (pigment(wide, p) * .75 + .1) * second.x * second.y * flow * mix(1., bloom, .7);
    absorbed += (pigment(near, p) * .5 + vec3(.62, .56, .46)) * third.x * third.y * (.6 + .5 * flow);

    // The bride is bare paper; the groom, a single dark wash
    vec2 pair = texture(couple, (px - box.xy) / box.zw).rg;
    absorbed *= 1. - max(pair.r, pair.g);
    float ground = .42 - abs(p.y - 341.) / 40. - abs(p.x - 258.) / 400. + (noise(vec2(p.x * .018, p.y * .2)) - .5) * .8;
    vec2 floor_ = wash(ground, .015, .5, .35, p, 3.);
    absorbed += vec3(.2, .24, .4) * floor_.x * floor_.y * flow * (1. - max(pair.r, pair.g));
    absorbed += vec3(.78, .7, .5) * pair.g * (.65 + .5 * noise(p * .25)) * smoothstep(.62, .72, t);

    // Drops shaken off the brush
    vec2 cell = floor(p / 27.), spot = (cell + .2 + .6 * vec2(hash(cell), hash(cell + 4.))) * 27.;
    float radius = .5 + 2.6 * pow(hash(cell + 8.), 3.), d = distance(p, spot) + (noise(p * .6) - .5) * .8;
    float drop = smoothstep(radius, radius - .5, d) * step(.68, hash(cell + 12.)) * step(.55 + .4 * hash(cell + 5.), t);
    drop *= smoothstep(-.5, -.1, inside) * smoothstep(.3, .05, inside) * step(p.y, 330.);
    vec3 paint = mix(vec3(.35, .1, .8), vec3(.55, .25, .06), step(.5, hash(cell + 15.)));
    absorbed += paint * drop * (.5 + .6 * smoothstep(radius - 1.2, radius, d));

    // Pigment settles in the hollows of the paper
    absorbed *= 1. + (.5 - tooth) * .75;
  }
  color = vec4(paper * exp(-absorbed), 1.) * sheet;
}`;

type Stroke = { path: Path2D; w: number; o: number };

/** Maps the units of the strokes to a canvas that shows VIEW. */
const strokeSpace = (context: CanvasRenderingContext2D) => {
  const scale = context.canvas.width / VIEW.width;
  const unit = scale / 1.65;
  context.setTransform(
    unit,
    0,
    0,
    unit,
    (260 - VIEW.x) * scale - 800 * unit,
    (328 - VIEW.y) * scale - 800 * unit
  );
};

const createWashes = (canvas: HTMLCanvasElement, photo: HTMLImageElement) => {
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
  if (!gl) return null;

  const texture = (unit: number, image: TexImageSource | null, width = 0, height = 0) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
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

  // The patches are the expensive part, so they are worked out once
  const width = photo.naturalWidth * 2;
  const height = photo.naturalHeight * 2;
  const patches = texture(1, null, width, height);
  gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, patches, 0);
  texture(0, photo);
  if (!fullCanvasShader(gl, PATCHES)) return null;
  gl.viewport(0, 0, width, height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.activeTexture(gl.TEXTURE1);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  const mask = document.createElement("canvas");
  mask.width = VIEW.width * 2;
  mask.height = VIEW.height * 2;
  const context = mask.getContext("2d")!;
  context.fillRect(0, 0, mask.width, mask.height);
  strokeSpace(context);
  context.fillStyle = "#f00";
  context.fill(new Path2D(BARE));
  context.fillStyle = "#0f0";
  context.fill(new Path2D(SUIT));
  texture(2, mask);

  const uniform = fullCanvasShader(gl, WASHES);
  if (!uniform) return null;
  gl.uniform1i(uniform("patches"), 1);
  gl.uniform1i(uniform("couple"), 2);
  const [size, box, ratio, t] = ["size", "box", "ratio", "t"].map(uniform);
  return (progress: number, view: HTMLElement) => {
    const scale = canvas.width / canvas.clientWidth;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform4f(
      box,
      view.offsetLeft * scale,
      view.offsetTop * scale,
      view.offsetWidth * scale,
      view.offsetHeight * scale
    );
    gl.uniform1f(ratio, scale);
    gl.uniform1f(t, progress);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
};

export type Paint = (progress: number) => void;

/**
 * Sheet of paper on which the sanctuary of La Braña is drawn and painted live, beside `children`.
 * `ref` receives how to paint it from 0 to 1; at 0 it is transparent.
 */
const Watercolor = ({ ref, children }: { ref: Ref<Paint>; children: React.ReactNode }) => {
  const sheet = useRef<HTMLCanvasElement>(null);
  const pencil = useRef<HTMLCanvasElement>(null);
  const paint = useRef<Paint>(null);

  useImperativeHandle(ref, () => (progress) => paint.current?.(progress), []);

  useEffect(() => {
    const canvas = sheet.current!;
    const drawing = pencil.current!;
    const context = drawing.getContext("2d")!;
    let washes: ReturnType<typeof createWashes> = null;
    let strokes: Stroke[] = [];
    let drawn = 0;
    let progress = 0;
    let cancelled = false;

    const redraw = () => {
      // Without WebGL, plain paper keeps the dark words readable
      if (washes) washes(progress, drawing);
      else canvas.style.background = progress ? PAPER : "";

      const until = Math.round(Math.min(progress / DRAWING, 1) * strokes.length);
      if (until < drawn) {
        context.resetTransform();
        context.clearRect(0, 0, drawing.width, drawing.height);
        drawn = 0;
      }
      strokeSpace(context);
      context.strokeStyle = PENCIL;
      context.lineCap = "round";
      for (; drawn < until; drawn++) {
        const { path, w, o } = strokes[drawn];
        context.lineWidth = w * 0.7;
        context.globalAlpha = o * 0.8;
        context.stroke(path);
      }
    };
    paint.current = (value) => {
      progress = value;
      redraw();
    };

    Promise.all([loadImage("/images/sanctuary.webp"), import("../utils/brana-strokes.json")])
      .then(([photo, { default: data }]) => {
        if (cancelled) return;
        washes = createWashes(canvas, photo);
        strokes = [
          ...data.slice(CHURCH[0], CHURCH[1]),
          // The faint ones are white chalk shading, which would dirty the dress
          ...data.slice(COUPLE).filter(({ o }) => o > 0.65),
        ].map(({ d, w, o }) => ({ path: new Path2D(d), w, o }));
        redraw();
      })
      .catch((error) => console.error("No se ha podido cargar la acuarela:", error));

    const observer = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      // Resizing a canvas also clears it
      drawing.width = Math.round(drawing.clientWidth * window.devicePixelRatio);
      drawing.height = Math.round(drawing.clientHeight * window.devicePixelRatio);
      drawn = 0;
      redraw();
    });
    observer.observe(canvas);
    observer.observe(drawing);
    return () => {
      cancelled = true;
      paint.current = null;
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <canvas ref={sheet} aria-hidden className="absolute inset-0 size-full" />
      <div className="absolute inset-0 flex items-center justify-center gap-[2vw] portrait:flex-col portrait:gap-[2dvh]">
        {children}
        <canvas
          ref={pencil}
          aria-hidden
          className="aspect-[540/390] w-[min(56vw,120dvh)] shrink-0 mix-blend-multiply portrait:w-[min(96vw,70dvh)]"
        />
      </div>
    </>
  );
};

export default Watercolor;
