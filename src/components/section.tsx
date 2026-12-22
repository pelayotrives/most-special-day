import { cn } from "@/lib/utils";

interface SectionProps {
  id: string;
  title: string;
  className?: string;
  titleClassName?: string;
  children: React.ReactNode;
}

const Section = ({ id, title, className, titleClassName, children }: SectionProps) => (
  <section id={id} className={cn("scroll-mt-16 py-20 lg:py-28", className)}>
    <div className="shell grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
      <h2
        className={cn(
          "text-balance font-display text-3xl leading-tight lg:sticky lg:top-24 lg:self-start lg:text-4xl lg:leading-tight",
          titleClassName
        )}
      >
        {title}
      </h2>
      <div data-aos="fade-up" className="min-w-0 space-y-8 leading-relaxed">
        {children}
      </div>
    </div>
  </section>
);

export default Section;
