import { useId } from "react";

// GSAP rounds strokeDashoffset to integers: with pathLength 1 the stroke would pop in at once
export const PEN_STEPS = 10000;

export interface Writing {
  viewBox: string;
  /** Outline of each letter and the path that the nib follows to write it, in order */
  glyphs: { d: string; pens: { d: string; w: number; length: number }[] }[];
}

interface HandwritingProps extends React.SVGProps<SVGSVGElement> {
  writing: Writing;
  penClassName?: string;
}

/** Handwritten words. Moving the dash of each `.pen` from PEN_STEPS to 0 writes them. */
const Handwriting = ({ writing, penClassName = "", ...props }: HandwritingProps) => {
  const id = useId();
  const [x, y, width, height] = writing.viewBox.split(" ");
  return (
    <svg viewBox={writing.viewBox} {...props}>
      {writing.glyphs.map(({ d, pens }, i) => (
        <g key={i}>
          {/* The nib only uncovers the outline, which keeps the thick and thin of the pressure */}
          <mask
            id={`${id}-${i}`}
            maskUnits="userSpaceOnUse"
            x={x}
            y={y}
            width={width}
            height={height}
          >
            {pens.map((pen, j) => (
              <path
                key={j}
                d={pen.d}
                pathLength={PEN_STEPS}
                strokeDasharray={PEN_STEPS}
                strokeWidth={pen.w}
                className={`pen fill-none stroke-white [stroke-linecap:round] [stroke-linejoin:round] ${penClassName}`}
              />
            ))}
          </mask>
          <path d={d} mask={`url(#${id}-${i})`} fill="currentColor" />
        </g>
      ))}
    </svg>
  );
};

export default Handwriting;
