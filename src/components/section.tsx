import { cn } from "@/lib/utils";
import Panel from "./panel";
import Sketch from "./sketch";

interface SectionProps extends React.ComponentProps<typeof Panel> {
  title: string;
  titleClassName?: string;
}

const Section = ({ title, className, titleClassName, children, ...props }: SectionProps) => (
  <Panel className={cn("py-20 lg:py-28", className)} {...props}>
    <div className="shell grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <h2
          className={cn(
            "text-balance font-display text-3xl leading-tight lg:text-4xl lg:leading-tight",
            titleClassName
          )}
        >
          {title}
        </h2>
        <Sketch id={props.id} />
      </div>
      <div className="min-w-0 space-y-8 leading-relaxed">{children}</div>
    </div>
  </Panel>
);

export default Section;
