import AudioButton from "./audio";

const Hero = () => (
  <section className="bg-[linear-gradient(to_bottom,transparent_60%,hsl(var(--ochre))_60%)] pt-12 lg:pt-16">
    <div className="shell">
      <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h1 className="font-display text-5xl leading-none tracking-tight md:text-6xl lg:text-7xl lg:leading-none">
          Esther <span className="italic text-ochre-dark">&</span> Javier
        </h1>
        <div className="flex items-center gap-5">
          <p className="text-sm leading-6 md:text-right">
            12/07/2025
            <br />
            <span className="text-muted-foreground">La Braña, Asturias</span>
          </p>
          <AudioButton />
        </div>
      </div>
      <img
        src="/images/hero-1.jpg"
        width={1344}
        height={756}
        fetchPriority="high"
        alt="Esther y Javier sentados en una roca, con una guitarra"
        className="aspect-[4/5] w-full rounded-lg object-cover object-[38%_50%] grayscale sm:aspect-video"
      />
    </div>
  </section>
);

export default Hero;
