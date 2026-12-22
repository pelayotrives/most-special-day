import { cn } from "@/lib/utils";

/** Shooting stars behind the content of a dark Panel; they start over whenever it is displayed. */
const ShootingStars = ({ className }: { className?: string }) => (
  <div
    aria-hidden
    className={cn("absolute inset-0 -z-10 !mt-0 overflow-hidden motion-reduce:hidden", className)}
  >
    <span className="shooting-star left-[78%] top-[6%]" />
    <span className="shooting-star left-[42%] top-[3%] [animation-delay:3.5s] [animation-duration:11s]" />
    <span className="shooting-star left-[96%] top-[38%] [animation-delay:6s] [animation-duration:17s]" />
  </div>
);

export default ShootingStars;
