import { type SVGProps } from "react";

interface RunningIconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
}

export function RunningIcon({ size = 24, className, ...props }: RunningIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...props}
    >
      {/* Background circle */}
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      {/* Runner figure - uses CSS class for background color */}
      <g className="stroke-background" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* Head */}
        <circle cx="12" cy="6" r="1.5" className="fill-background" />
        {/* Torso */}
        <path d="M12 7.5v4" />
        {/* Back arm */}
        <path d="M12 9l-3 1.5" />
        {/* Front arm */}
        <path d="M12 9l3-1.5" />
        {/* Front leg - extended forward */}
        <path d="M12 11.5l3 4l1.5 2.5" />
        {/* Back leg - bent behind */}
        <path d="M12 11.5l-2.5 3.5l-3-0.5" />
      </g>
    </svg>
  );
}
