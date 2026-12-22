import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { MOTION_OK, whileHeld } from "@/lib/scroll";
import { fullCanvasShader, loadImage } from "@/lib/webgl";

const PUFFS = 28;
// Seconds each puff lasts, and bus widths between one and the next
const PUFF_LIFE = 3;
const PUFF_GAP = 0.022;
// Radius of the wheels in bus.png over its width
const WHEEL_RADIUS = 44 / 1086;
// Where the front of the bus waits, hidden in the fog
const START = 0.16;

// Unit: one bus width. Origin: bottom left corner of the canvas.
const FRAGMENT = `
uniform sampler2D bus;
uniform vec2 size;
uniform float time, form, left, lod, busX, spin, bob, tilt;
uniform vec3 puffs[${PUFFS}];

const vec2 IMAGE = vec2(1086., 328.);
const vec2 HEADLIGHT = vec2(.984, .117);

float fbm(vec2 p) {
  float sum = 0., weight = .5;
  for (int i = 0; i < 5; i++) {
    sum += weight * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
    weight *= .5;
  }
  return sum;
}

// x: fog that is seen, y: how much of the bus it hides, z: light on its folds
vec3 fog(vec2 p) {
  vec2 q = p * vec2(3.2, 5.) - vec2(time * .05, 0.);
  float n = fbm(q + 1.4 * vec2(fbm(q + time * .03), fbm(q + 9. - time * .02)));
  // The bank draws back as the bus gets clear of it
  float x = p.x + (n - .5) * .5 + .12 * (1. - left);
  float hides = smoothstep(.56, .24, x);
  float shape = smoothstep(0., .16, p.x) * smoothstep(.72, .34, x)
              * smoothstep(.5, .24, p.y + (n - .5) * .5) * smoothstep(0., .05, p.y);
  // Lit from above: compares the density with the one a little higher
  float above = fbm(q + vec2(-.12, .3) + 1.4 * vec2(fbm(q + time * .03), fbm(q + 9. - time * .02)));
  // It thickens from its densest wisps outwards
  shape *= smoothstep(.85 - .9 * form, 1.15 - .9 * form, n);
  return vec3(shape * mix(.72, 1., n) * mix(.5, .96, left), hides, clamp(.5 + (n - above) * 2.6, 0., 1.));
}

float headlight(vec2 p) {
  vec2 d = p - vec2(busX, 0.) - HEADLIGHT;
  float spread = .008 + .2 * max(d.x, 0.);
  float beam = exp(-pow((d.y + .1 * d.x) / spread, 2.)) * exp(-d.x * 5.) * smoothstep(-.004, .01, d.x);
  return min(1., beam * .8 + exp(-dot(d, d) / .0009));
}

vec4 sampleBus(vec2 i) {
  vec2 t = i / IMAGE;
  vec2 inside = step(vec2(0), t) * step(t, vec2(1));
  return textureLod(bus, t, lod) * inside.x * inside.y;
}

vec4 drawBus(vec2 p) {
  vec2 i = vec2(p.x - busX, IMAGE.y / IMAGE.x - p.y) * IMAGE.x;
  vec2 pivot = vec2(543., 269.), b = i - pivot;
  vec4 c = sampleBus(vec2(b.x + tilt * b.y, b.y - tilt * b.x) + pivot - vec2(0., bob));
  for (int n = 0; n < 2; n++) {
    vec2 hub = n == 0 ? vec2(289., 268.5) : vec2(869., 267.5);
    vec2 d = i - hub;
    float s = sin(spin), k = cos(spin);
    vec4 wheel = sampleBus(vec2(k * d.x + s * d.y, k * d.y - s * d.x) + hub);
    c = mix(c, wheel, smoothstep(44., 42., length(d)));
  }
  return c;
}

float smoke(vec2 p) {
  float density = 0.;
  vec2 drift = vec2(noise(p * 22.), noise(p * 22. + 40.)) - .5;
  for (int n = 0; n < ${PUFFS}; n++) {
    float age = puffs[n].z;
    if (age >= 1.) continue;
    float r = .014 + .075 * sqrt(age);
    vec2 centre = puffs[n].xy + vec2(-.03 * age, .13 * age);
    float d = length(p - centre + drift * (.02 + .07 * age)) / r;
    density += smoothstep(1., 0., d) * pow(1. - age, 1.6) * smoothstep(0., .06, age);
  }
  return (1. - exp(-density * .8)) * .75;
}

vec4 over(vec4 top, vec4 under) { return top + under * (1. - top.a); }

void main() {
  vec2 p = uv * size;
  vec3 f = fog(p);
  float s = smoke(p) * (1. - f.y);
  vec4 c = over(drawBus(p) * (1. - f.y), vec4(vec3(.47, .46, .45) * s, s));
  c = over(vec4(mix(vec3(.66, .68, .7), vec3(.93, .935, .94), f.z) * f.x, f.x), c);
  float light = headlight(p) * smoothstep(.6, 1., form) * smoothstep(0., .3, left) * (.4 + .6 * f.x);
  color = over(vec4(vec3(1., .85, .48) * light, light), c);
}`;

async function createScene(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
  const uniform = gl && fullCanvasShader(gl, FRAGMENT);
  if (!gl || !uniform) return null;

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  const image = await loadImage("/images/bus.png");
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const names = [
    "size",
    "time",
    "form",
    "left",
    "lod",
    "busX",
    "spin",
    "bob",
    "tilt",
    "puffs",
  ] as const;
  const at = Object.fromEntries(names.map((name) => [name, uniform(name)]));

  return {
    /** `busWidth` in CSS pixels, the unit of the whole scene. */
    resize(busWidth: number) {
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.size, canvas.clientWidth / busWidth, canvas.clientHeight / busWidth);
      gl.uniform1f(at.lod, Math.max(0, Math.log2(image.width / (busWidth * ratio)) - 0.3));
    },
    draw(
      values: Record<"time" | "form" | "left" | "busX" | "spin" | "bob" | "tilt", number>,
      puffs: Float32Array
    ) {
      for (const [name, value] of Object.entries(values)) gl.uniform1f(at[name], value);
      gl.uniform3fv(at.puffs, puffs);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/** Bus that comes out of the fog and brakes as the Panel `panelId` is held; scrolling back reverses it. */
const Bus = ({ panelId }: { panelId: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const busRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const bus = busRef.current!;
    // `form`: how much of the fog has gathered. `left`: share of the way still to go
    const drive = { form: 1, left: 0, bob: 0, tilt: 0 };
    const puffs = new Float32Array(PUFFS * 3).fill(1);
    let nextPuff = 0;
    let lastPuffX: number | null = null;
    let scene: Awaited<ReturnType<typeof createScene>> = null;
    let cancelled = false;

    const draw = () => {
      if (!scene) return;
      const road = canvas.clientWidth / bus.clientWidth;
      const remaining = drive.left * (road - START);
      const x = road - 1 - remaining;

      // Smoke only when moving forward; reversing just moves the starting point back
      lastPuffX = Math.min(lastPuffX ?? x, x);
      for (let i = 0; i < PUFFS && x - lastPuffX > PUFF_GAP; i++) {
        lastPuffX += PUFF_GAP;
        puffs.set([lastPuffX + 0.02, 0.045, 0], nextPuff * 3);
        nextPuff = (nextPuff + 1) % PUFFS;
      }
      scene.draw(
        { ...drive, time: gsap.ticker.time, busX: x, spin: -remaining / WHEEL_RADIUS },
        puffs
      );
    };

    let onScreen = false;
    const visibility = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting));
    visibility.observe(canvas);

    const animate = (_time: number, delta: number) => {
      for (let i = 2; i < puffs.length; i += 3) puffs[i] += delta / 1000 / PUFF_LIFE;
      if (onScreen) draw();
    };

    const observer = new ResizeObserver(() => {
      scene?.resize(bus.clientWidth);
      draw();
    });

    createScene(canvas)
      .then((created) => {
        if (cancelled || !created) return;
        scene = created;
        bus.style.visibility = "hidden";
        observer.observe(canvas);
      })
      .catch((error) => console.error("No se ha podido cargar el autobús:", error));

    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.ticker.add(animate);
      gsap
        .timeline({
          scrollTrigger: { ...whileHeld(panelId), start: "top bottom+=25%", scrub: 0.6 },
        })
        .fromTo(drive, { form: 0 }, { form: 1, duration: 1.8, ease: "none" }, 0)
        // power1.out is a constant deceleration
        .fromTo(drive, { left: 1 }, { left: 0, duration: 4, ease: "power1.out" }, 1.8)
        // Road vibration, then the nose dips while braking and springs back on stopping
        .to(drive, { bob: -2.4, duration: 0.16, ease: "sine.inOut", yoyo: true, repeat: 17 }, 1.8)
        .to(drive, { tilt: 0.006, duration: 1.4, ease: "sine.in" }, 4.4)
        .to(drive, { tilt: 0, duration: 1.1, ease: "elastic.out(1, 0.45)" }, 5.8)
        // Parked for a moment, so that a fast scroll does not cover it halfway
        .to({}, { duration: 1 });

      return () => gsap.ticker.remove(animate);
    });

    return () => {
      cancelled = true;
      visibility.disconnect();
      observer.disconnect();
      mm.revert();
    };
  }, [panelId]);

  return (
    <div aria-hidden className="relative">
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      <div className="ml-auto flex aspect-[2] w-[64%] max-w-[28rem] items-end">
        {/* Sets the scale of the scene and stays visible if there is no WebGL */}
        <img
          ref={busRef}
          width={1086}
          height={328}
          src="/images/bus.png"
          alt=""
          className="h-auto w-full"
        />
      </div>
    </div>
  );
};

export default Bus;
